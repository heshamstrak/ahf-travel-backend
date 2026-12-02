import { randomUUID } from "crypto";
import { MediaOwnerType, PrismaClient } from "@prisma/client";
import { LocalPublicMediaStorage } from "../../../src/admin/media/public-media-storage";
import { generatePublicMediaObjectName } from "../../../src/admin/media/public-media-storage";
import { validateImageFile } from "../../../src/admin/media/image-validation";
import type { AppConfig } from "../../../src/config/env";

/**
 * One real, individually rights-checked image to import — never a bulk/automated scrape. Every
 * field here must trace to a specific, read licence on a specific file page (see SOURCES.md /
 * IMAGE_CANDIDATES.md); this module only moves bytes and writes rows, it makes no licensing
 * decision of its own.
 */
export interface ImageCandidate {
  hotelSlug: string;
  /** Omit for a HOTEL-level (cover/gallery) image; set for a specific ROOM's image. */
  roomCode?: string;
  /** The real, direct, downloadable file URL (e.g. an upload.wikimedia.org path) — never a wiki
   *  page URL or a hotlink-only CDN path we don't control. */
  url: string;
  isCover: boolean;
  /** Media.altText has no Arabic column — kept in English, matching the rest of the existing Media
   *  model (altText is a single field for every existing image in this catalogue). */
  altText: string;
  /** Required attribution text for the licence (e.g. "Daniel Mayer, CC BY-SA 4.0"). */
  attribution: string;
  /** Short licence code recorded on the row (e.g. "CC-BY-SA-4.0", "CC-BY-3.0", "PD"). */
  licenseCode: string;
  width: number;
  height: number;
}

export interface ImageImportSummary {
  imported: string[];
  skippedExisting: string[];
  errors: string[];
}

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

// The real, running LocalPublicMediaStorage class, instantiated directly (not through Nest's DI
// container — a seeder script isn't a request handler) with the same publicMediaDir the backend
// itself resolves from PUBLIC_MEDIA_DIR, so a file written here is immediately servable by the
// already-running `GET /api/v1/media/*key` route — no new storage mechanism, no new route.
function buildStorage(): LocalPublicMediaStorage {
  const config = { publicMediaDir: process.env.PUBLIC_MEDIA_DIR ?? "var/public-media" } as AppConfig;
  return new LocalPublicMediaStorage(config);
}

/**
 * Downloads and attaches a list of already-approved image candidates. Idempotent: re-running with
 * the same candidates skips any (owner, sourceUrl) pair already imported — never creates a
 * duplicate Media row or re-downloads a file it already has. Real bytes are fetched and written
 * through the production storage class (`source: UPLOAD`); `sourceUrl` is kept purely as a
 * provenance/attribution record of where the file came from, not as a live hotlink.
 */
export async function importApprovedImages(prisma: PrismaClient, candidates: ImageCandidate[], dryRun: boolean): Promise<ImageImportSummary> {
  const storage = buildStorage();
  const summary: ImageImportSummary = { imported: [], skippedExisting: [], errors: [] };

  for (const candidate of candidates) {
    const label = `${candidate.hotelSlug}${candidate.roomCode ? "/" + candidate.roomCode : ""} <- ${candidate.url}`;
    try {
      const hotel = await prisma.hotel.findUnique({ where: { slug: candidate.hotelSlug } });
      if (!hotel) {
        summary.errors.push(`${label}: hotel not found`);
        continue;
      }
      let ownerType: MediaOwnerType = "HOTEL";
      let ownerId = hotel.id;
      if (candidate.roomCode) {
        const room = await prisma.room.findUnique({ where: { hotelId_code: { hotelId: hotel.id, code: candidate.roomCode } } });
        if (!room) {
          summary.errors.push(`${label}: room "${candidate.roomCode}" not found under ${candidate.hotelSlug}`);
          continue;
        }
        ownerType = "ROOM";
        ownerId = room.id;
      }

      const existing = await prisma.media.findFirst({ where: { ownerType, ownerId, sourceUrl: candidate.url, deletedAt: null } });
      if (existing) {
        summary.skippedExisting.push(label);
        continue;
      }

      if (dryRun) {
        summary.imported.push(`${label} (dry run — no write)`);
        continue;
      }

      const response = await fetch(candidate.url, {
        headers: { "User-Agent": "AHFTravelCatalogImport/1.0 (verified hotel-catalog image import; contact: admin@ahf-travel.example)" },
      });
      if (!response.ok) {
        summary.errors.push(`${label}: download failed, HTTP ${response.status}`);
        continue;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const validated = validateImageFile({ buffer, size: buffer.length }, MAX_IMAGE_BYTES);
      const objectName = generatePublicMediaObjectName(validated.extension);
      const stored = await storage.save(objectName, buffer);

      if (candidate.isCover) {
        await prisma.media.updateMany({ where: { ownerType, ownerId, isCover: true, deletedAt: null }, data: { isCover: false } });
      }
      const nextSort = await prisma.media.count({ where: { ownerType, ownerId, deletedAt: null } });
      await prisma.media.create({
        data: {
          id: randomUUID(),
          ownerType,
          ownerId,
          storageKey: stored.storageKey,
          variants: {},
          mimeType: validated.mimeType,
          width: candidate.width,
          height: candidate.height,
          sizeBytes: stored.sizeBytes,
          altText: candidate.altText,
          source: "UPLOAD",
          sourceUrl: candidate.url,
          attribution: candidate.attribution,
          licenseCode: candidate.licenseCode,
          status: "READY",
          isCover: candidate.isCover,
          sortOrder: nextSort,
        },
      });
      summary.imported.push(label);
    } catch (error) {
      summary.errors.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return summary;
}
