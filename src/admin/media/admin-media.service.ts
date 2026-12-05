import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { AppError, Errors } from "../../common/errors";
import { writeAudit } from "../../common/audit";
import { PrismaService } from "../../prisma/prisma.service";
import { AdminActor, auditActorOf } from "../common/admin-actor";
import { ImportMediaFromUrlDto, ListMediaQuery, UpdateMediaDto, UploadMediaDto, VIDEO_CAPABLE_OWNER_TYPES } from "./admin-media.dto";
import { validateImageFile } from "./image-validation";
import { generatePublicMediaObjectName, PUBLIC_MEDIA_STORAGE } from "./public-media-storage";
import type { FileStorage } from "../../payments/storage";
import { BRANDING_SLOT_OWNER_IDS } from "../settings/branding-slots";
import { assertSafeImageUrl } from "./ssrf-guard";
import { validationFailed } from "../../common/errors";

@Injectable()
export class AdminMediaService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PUBLIC_MEDIA_STORAGE) private readonly storage: FileStorage,
  ) {}

  /** Confirms the referenced catalogue row actually exists, so Media never silently points at
   *  nothing. Media.ownerId has no foreign key (polymorphic across seven owner types), so this is
   *  the only integrity check available, and must run before the row is created. */
  private async assertOwnerExists(ownerType: UploadMediaDto["ownerType"], ownerId: string): Promise<void> {
    const exists = await (async () => {
      switch (ownerType) {
        case "DESTINATION":
          return this.prisma.destination.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "HOTEL":
          return this.prisma.hotel.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "ROOM":
          return this.prisma.room.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "TOUR":
          return this.prisma.tour.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "CAR_MODEL":
          return this.prisma.carModel.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "TRANSFER_VEHICLE_CLASS":
          return this.prisma.transferVehicleClass.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "PACKAGE":
          return this.prisma.package.findUnique({ where: { id: ownerId }, select: { id: true } });
        case "SITE_BRANDING":
          return BRANDING_SLOT_OWNER_IDS.includes(ownerId) ? { id: ownerId } : null;
        case "HERO_SLIDE_DESKTOP":
        case "HERO_SLIDE_MOBILE":
        case "HERO_SLIDE_POSTER":
          return this.prisma.heroSlide.findUnique({ where: { id: ownerId }, select: { id: true } });
      }
    })();
    if (!exists) throw Errors.notFound("Owner record");
  }

  /** The admin UI's gallery for one owner (a hotel, a room, a tour, …) — every non-deleted image, in
   *  display order, cover first. There is no public equivalent of this: the public catalogue reads
   *  already select and order covers/galleries per product (Milestone 2), this is only for the admin
   *  media-management screens. */
  async list(query: ListMediaQuery) {
    const rows = await this.prisma.media.findMany({
      where: { ownerType: query.ownerType, ownerId: query.ownerId, deletedAt: null },
      orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.map((row) => this.toView(row));
  }

  async upload(dto: UploadMediaDto, file: { buffer: Buffer; size: number }, maxBytes: number, actor: AdminActor) {
    await this.assertOwnerExists(dto.ownerType, dto.ownerId);
    const validated = validateImageFile(file, maxBytes, { allowVideo: VIDEO_CAPABLE_OWNER_TYPES.includes(dto.ownerType) });
    const objectName = generatePublicMediaObjectName(validated.extension);
    const stored = await this.storage.save(objectName, file.buffer);

    const media = await this.prisma.$transaction(async (tx) => {
      if (dto.isCover) {
        await tx.media.updateMany({ where: { ownerType: dto.ownerType, ownerId: dto.ownerId, isCover: true }, data: { isCover: false } });
      }
      const nextSort = await tx.media.count({ where: { ownerType: dto.ownerType, ownerId: dto.ownerId } });
      const row = await tx.media.create({
        data: {
          id: randomUUID(),
          ownerType: dto.ownerType,
          ownerId: dto.ownerId,
          storageKey: stored.storageKey,
          variants: {},
          mimeType: validated.mimeType,
          width: 0,
          height: 0,
          sizeBytes: stored.sizeBytes,
          altText: dto.altText ?? `${dto.ownerType.toLowerCase().replace(/_/g, " ")} image`,
          source: "UPLOAD",
          status: "READY",
          isCover: dto.isCover ?? false,
          sortOrder: nextSort,
          uploadedById: actor.id,
        },
      });
      await writeAudit(tx, {
        actor: auditActorOf(actor),
        action: "media.uploaded",
        aggregateType: "Media",
        aggregateId: row.id,
        after: { ownerType: dto.ownerType, ownerId: dto.ownerId },
      });
      return row;
    });

    return this.toView(media);
  }

  /**
   * Fetches an image from an admin-supplied URL and attaches it, exactly like `upload()` but
   * sourced server-side instead of from a multipart file — same storage provider (whatever
   * `PUBLIC_MEDIA_STORAGE` is bound to, not hardcoded), same validation, same Media row shape.
   * `dto.confirmedUsageRights` must be `true` (enforced by the DTO itself) — this method is the
   * one place that boolean has any effect: it is never stored, it only gates whether this method
   * runs at all, so there's no way to import an image without an admin having explicitly ticked it
   * for this specific image, every time.
   */
  async importFromUrl(dto: ImportMediaFromUrlDto, maxBytes: number, actor: AdminActor) {
    await this.assertOwnerExists(dto.ownerType, dto.ownerId);

    const existing = await this.prisma.media.findFirst({
      where: { ownerType: dto.ownerType, ownerId: dto.ownerId, sourceUrl: dto.url, deletedAt: null },
    });
    if (existing) throw Errors.conflict("DUPLICATE_IMAGE", "This exact image URL is already attached to this item");

    // Resolves DNS itself and rejects anything private/reserved/loopback — not just a string check
    // on the hostname, which a DNS-rebinding attack would bypass.
    const url = await assertSafeImageUrl(dto.url);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    let response: Response;
    try {
      // Manual redirect handling: a 3xx is rejected outright rather than followed, so a safe,
      // validated URL can't be silently redirected to an unsafe one after the check above.
      response = await fetch(url, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "AHFTravelAdminImageImport/1.0 (+admin-initiated hotel media import)" },
      });
    } catch {
      throw validationFailed([{ field: "url", message: "could not be fetched" }]);
    } finally {
      clearTimeout(timeout);
    }
    if (response.status >= 300 && response.status < 400) {
      throw validationFailed([{ field: "url", message: "redirects are not allowed — use the final, direct image URL" }]);
    }
    if (!response.ok) {
      throw validationFailed([{ field: "url", message: `the server returned HTTP ${response.status}` }]);
    }
    const declaredLength = Number(response.headers.get("content-length") ?? "0");
    if (declaredLength > maxBytes) {
      throw validationFailed([{ field: "url", message: "file is too large" }]);
    }
    if (!response.body) {
      throw validationFailed([{ field: "url", message: "the response had no content" }]);
    }

    // Enforced on the real byte stream, not just the (attacker-controlled, optional) Content-Length
    // header — a server that lies about its length, or omits it, can't bypass the size limit.
    interface ChunkResult {
      done: boolean;
      value?: Uint8Array;
    }
    const reader = response.body.getReader() as { read: () => Promise<ChunkResult>; cancel: () => Promise<void> };
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const result = await reader.read();
      if (result.done || !result.value) break;
      const value = result.value;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw validationFailed([{ field: "url", message: "file is too large" }]);
      }
      chunks.push(value);
    }
    const buffer = Buffer.concat(chunks);

    const validated = validateImageFile({ buffer, size: buffer.length }, maxBytes, { allowVideo: VIDEO_CAPABLE_OWNER_TYPES.includes(dto.ownerType) });
    const objectName = generatePublicMediaObjectName(validated.extension);
    const stored = await this.storage.save(objectName, buffer);

    const media = await this.prisma.$transaction(async (tx) => {
      if (dto.isCover) {
        await tx.media.updateMany({ where: { ownerType: dto.ownerType, ownerId: dto.ownerId, isCover: true, deletedAt: null }, data: { isCover: false } });
      }
      const nextSort = await tx.media.count({ where: { ownerType: dto.ownerType, ownerId: dto.ownerId, deletedAt: null } });
      const row = await tx.media.create({
        data: {
          id: randomUUID(),
          ownerType: dto.ownerType,
          ownerId: dto.ownerId,
          storageKey: stored.storageKey,
          variants: {},
          mimeType: validated.mimeType,
          width: 0,
          height: 0,
          sizeBytes: stored.sizeBytes,
          altText: dto.altText,
          source: "UPLOAD",
          sourceUrl: dto.url,
          attribution: dto.attribution,
          licenseCode: dto.licenseCode,
          status: "READY",
          isCover: dto.isCover ?? false,
          sortOrder: nextSort,
          uploadedById: actor.id,
        },
      });
      await writeAudit(tx, {
        actor: auditActorOf(actor),
        action: "media.imported_from_url",
        aggregateType: "Media",
        aggregateId: row.id,
        after: { ownerType: dto.ownerType, ownerId: dto.ownerId, sourceUrl: dto.url, attribution: dto.attribution, licenseCode: dto.licenseCode },
      });
      return row;
    });

    return this.toView(media);
  }

  async update(id: string, dto: UpdateMediaDto, actor: AdminActor) {
    const existing = await this.prisma.media.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw Errors.notFound("Media");

    const updated = await this.prisma.$transaction(async (tx) => {
      if (dto.isCover) {
        await tx.media.updateMany({ where: { ownerType: existing.ownerType, ownerId: existing.ownerId, isCover: true, NOT: { id } }, data: { isCover: false } });
      }
      const row = await tx.media.update({
        where: { id },
        data: {
          ...(dto.altText !== undefined ? { altText: dto.altText } : {}),
          ...(dto.isCover !== undefined ? { isCover: dto.isCover } : {}),
          ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        },
      });
      await writeAudit(tx, {
        actor: auditActorOf(actor),
        action: "media.updated",
        aggregateType: "Media",
        aggregateId: id,
        after: dto as unknown as Prisma.InputJsonValue,
      });
      return row;
    });
    return this.toView(updated);
  }

  /** Replaces the underlying file of an existing Media row in place: same id, same gallery
   *  position (sortOrder) and cover status, new bytes. The alternative — delete then re-upload —
   *  loses position and cover status, which is why this exists as its own action. The previous
   *  object is left in storage, same as `remove()` leaves its object behind: this module has no
   *  storage-delete primitive (see `FileStorage`), so neither path hard-deletes bytes on disk. */
  async replaceFile(id: string, file: { buffer: Buffer; size: number }, maxBytes: number, actor: AdminActor) {
    const existing = await this.prisma.media.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw Errors.notFound("Media");

    const validated = validateImageFile(file, maxBytes, { allowVideo: VIDEO_CAPABLE_OWNER_TYPES.includes(existing.ownerType as UploadMediaDto["ownerType"]) });
    const objectName = generatePublicMediaObjectName(validated.extension);
    const stored = await this.storage.save(objectName, file.buffer);

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.media.update({
        where: { id },
        data: {
          storageKey: stored.storageKey,
          mimeType: validated.mimeType,
          sizeBytes: stored.sizeBytes,
          width: 0,
          height: 0,
          // The new bytes are a real admin upload now, not whatever this row started as — otherwise
          // toView() would keep serving the old external sourceUrl instead of the replaced file.
          source: "UPLOAD",
          sourceUrl: null,
          attribution: null,
          licenseCode: null,
        },
      });
      await writeAudit(tx, {
        actor: auditActorOf(actor),
        action: "media.replaced",
        aggregateType: "Media",
        aggregateId: id,
        after: { ownerType: existing.ownerType, ownerId: existing.ownerId },
      });
      return row;
    });
    return this.toView(updated);
  }

  async remove(id: string, actor: AdminActor): Promise<void> {
    const existing = await this.prisma.media.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw Errors.notFound("Media");
    await this.prisma.$transaction(async (tx) => {
      await tx.media.update({ where: { id }, data: { deletedAt: new Date(), status: "REJECTED" } });
      await writeAudit(tx, {
        actor: auditActorOf(actor),
        action: "media.removed",
        aggregateType: "Media",
        aggregateId: id,
        after: {},
      });
    });
  }

  async readFile(storageKey: string): Promise<{ buffer: Buffer }> {
    try {
      return { buffer: await this.storage.read(storageKey) };
    } catch {
      throw new AppError(HttpStatus.NOT_FOUND, "NOT_FOUND", "File was not found");
    }
  }

  private toView(media: {
    id: string;
    ownerType: string;
    ownerId: string;
    storageKey: string;
    source?: string;
    sourceUrl?: string | null;
    attribution?: string | null;
    licenseCode?: string | null;
    altText: string;
    isCover: boolean;
    sortOrder: number;
    mimeType?: string;
  }) {
    return {
      id: media.id,
      ownerType: media.ownerType,
      ownerId: media.ownerId,
      // Seed-imported rows (MediaReader.urlOf mirrors this) point at their real external source —
      // their storageKey is a synthetic reference, not a real stored object, so it can't be served
      // back through this module's own /media/*key route the way an admin upload can.
      url: media.source === "IMPORTED_EXTERNAL" && media.sourceUrl ? media.sourceUrl : `/api/v1/media/${media.storageKey}`,
      altText: media.altText,
      isCover: media.isCover,
      sortOrder: media.sortOrder,
      sourceUrl: media.sourceUrl ?? null,
      attribution: media.attribution ?? null,
      licenseCode: media.licenseCode ?? null,
      mimeType: media.mimeType ?? null,
    };
  }
}
