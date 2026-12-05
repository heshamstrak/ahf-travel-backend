import { randomUUID } from "crypto";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Errors } from "../../common/errors";
import { writeAudit } from "../../common/audit";
import { PrismaService } from "../../prisma/prisma.service";
import { MediaReader } from "../../catalog/common/media";
import { AdminActor, auditActorOf } from "../common/admin-actor";
import { CreateHeroSlideDto, UpdateHeroSlideDto } from "./admin-hero-slides.dto";

@Injectable()
export class AdminHeroSlidesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaReader,
  ) {}

  private async attachMedia<T extends { id: string }>(rows: T[]) {
    const ids = rows.map((r) => r.id);
    const [desktop, mobile, poster] = await Promise.all([
      this.media.coversByOwner("HERO_SLIDE_DESKTOP", ids),
      this.media.coversByOwner("HERO_SLIDE_MOBILE", ids),
      this.media.coversByOwner("HERO_SLIDE_POSTER", ids),
    ]);
    return rows.map((r) => ({
      ...r,
      desktopMedia: desktop.get(r.id) ?? null,
      mobileMedia: mobile.get(r.id) ?? null,
      posterMedia: poster.get(r.id) ?? null,
    }));
  }

  async list() {
    const rows = await this.prisma.heroSlide.findMany({ where: { deletedAt: null }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
    return this.attachMedia(rows);
  }

  async get(id: string) {
    const row = await this.prisma.heroSlide.findUnique({ where: { id } });
    if (!row || row.deletedAt) throw Errors.notFound("Hero slide");
    const [withMedia] = await this.attachMedia([row]);
    return withMedia;
  }

  async create(dto: CreateHeroSlideDto, actor: AdminActor) {
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.heroSlide.create({
        data: {
          id: randomUUID(),
          mediaType: dto.mediaType ?? "IMAGE",
          badgeEn: dto.badgeEn ?? null,
          badgeAr: dto.badgeAr ?? null,
          titleEn: dto.titleEn,
          titleAr: dto.titleAr ?? null,
          descriptionEn: dto.descriptionEn ?? null,
          descriptionAr: dto.descriptionAr ?? null,
          ctaTextEn: dto.ctaTextEn ?? null,
          ctaTextAr: dto.ctaTextAr ?? null,
          ctaUrl: dto.ctaUrl ?? null,
          overlayOpacity: dto.overlayOpacity ?? 0.45,
          objectPosition: dto.objectPosition ?? "center center",
          durationMs: dto.durationMs ?? 6000,
          sortOrder: dto.sortOrder ?? 0,
          isActive: dto.isActive ?? false,
          createdById: actor.id,
          updatedById: actor.id,
        },
      });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "hero_slide.created", aggregateType: "HeroSlide", aggregateId: row.id, after: { titleEn: row.titleEn } });
      return row;
    });
  }

  async update(id: string, dto: UpdateHeroSlideDto, actor: AdminActor) {
    await this.get(id);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.heroSlide.update({ where: { id }, data: { ...dto, updatedById: actor.id } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "hero_slide.updated", aggregateType: "HeroSlide", aggregateId: id, after: dto as unknown as Prisma.InputJsonValue });
      return row;
    });
  }

  async setActive(id: string, isActive: boolean, actor: AdminActor) {
    await this.get(id);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.heroSlide.update({ where: { id }, data: { isActive, updatedById: actor.id } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "hero_slide.active_changed", aggregateType: "HeroSlide", aggregateId: id, after: { isActive } });
      return row;
    });
  }

  /** Soft-delete, same convention as every other catalogue entity — never a hard delete, so a
   *  slide's audit trail and any cached reference to its id survive. */
  async remove(id: string, actor: AdminActor): Promise<void> {
    await this.get(id);
    await this.prisma.$transaction(async (tx) => {
      await tx.heroSlide.update({ where: { id }, data: { deletedAt: new Date(), isActive: false, updatedById: actor.id } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "hero_slide.deleted", aggregateType: "HeroSlide", aggregateId: id, after: {} });
    });
  }
}
