import { randomUUID } from "crypto";
import { ContentStatus, Prisma, PrismaClient } from "@prisma/client";
import { MANDATORY_HOTELS } from "./mandatory-hotels";
import { SHORTLIST_HOTELS } from "./shortlist-hotels";
import type { HotelCatalogEntry, HotelCatalogRoom } from "./types";

export interface SeedHotelCatalogOptions {
  /** Compute and log what would happen; write nothing. */
  dryRun?: boolean;
  /** Without this, a hotel slug that already exists is left completely untouched — this is what
   *  keeps the seeder idempotent AND safe to re-run without clobbering an admin's edits. Pass this
   *  only when you specifically mean to re-apply a verified catalog correction. */
  update?: boolean;
  /** Limit the run to these hotel slugs (mandatory + shortlist, mixed). Omit for "all". */
  only?: string[];
}

export interface SeedHotelCatalogSummary {
  hotelsCreated: string[];
  hotelsUpdated: string[];
  hotelsSkipped: string[];
  roomsCreated: string[];
  roomsSkipped: string[];
  archivedStaleRooms: string[];
  errors: string[];
}

/** Pre-existing demo-era rooms that a real catalog import supersedes. Archived (status flipped,
 *  never deleted) so real historical BookingItem/Inquiry references stay intact, and the rooms stop
 *  showing on the newly-enriched, real hotel listing. Never includes `hidden-draft-room` — that one
 *  is e2e test fixture infrastructure, not demo product content, and must never be touched here. */
const DEMO_ROOM_CODES_TO_ARCHIVE: Record<string, string[]> = {
  "four-seasons-cairo": ["fs-nile-king", "fs-family-suite"],
};

const QUOTE_ONLY_POLICY_CODE = "quote-terms-tbc";

function emptyLogger(): SeedHotelCatalogSummary {
  return { hotelsCreated: [], hotelsUpdated: [], hotelsSkipped: [], roomsCreated: [], roomsSkipped: [], archivedStaleRooms: [], errors: [] };
}

function hotelData(entry: HotelCatalogEntry, destinationId: string) {
  return {
    name: entry.name,
    nameAr: entry.nameAr ?? null,
    destinationId,
    propertyType: entry.propertyType,
    starRating: entry.starRating,
    addressLine: entry.addressLine,
    governorate: entry.governorate ?? null,
    district: entry.district ?? null,
    latitude: entry.latitude ?? null,
    longitude: entry.longitude ?? null,
    description: entry.description,
    descriptionAr: entry.descriptionAr ?? null,
    websiteUrl: entry.websiteUrl ?? null,
    checkInTime: entry.checkInTime,
    checkOutTime: entry.checkOutTime,
    amenities: entry.amenities,
    amenitiesAr: entry.amenitiesAr ?? [],
    internalContact: entry.internalContact && Object.keys(entry.internalContact).length > 0 ? (entry.internalContact as Prisma.InputJsonValue) : Prisma.DbNull,
    // Never carry over a fabricated rating — there is no real review system behind this platform
    // (see the earlier plan.md SEO-phase audit finding). Zero is honest; the frontend hides the
    // rating badge entirely when reviewCount is 0, rather than show "0 Exceptional 0 reviews".
    guestRatingAvg: 0,
    reviewCount: 0,
    status: entry.status as ContentStatus,
  };
}

/** A verified, real room/suite NAME is what gates publishing — not full specs. Size, beds and
 *  occupancy are genuinely unconfirmed for many real categories (see SOURCES.md), and are kept
 *  null rather than guessed; that's a display gap, not a reason to hide an otherwise real,
 *  quote-only CONTACT_FOR_PRICE category from customers. `forceDraft` is the deliberate override
 *  for the rarer case where even the NAME itself came from a lower-confidence source (e.g. a
 *  partial-page extraction) and shouldn't be shown as confirmed yet. */
function isRoomPublishable(room: HotelCatalogRoom): boolean {
  return !room.forceDraft;
}

async function ensureQuoteOnlyPolicy(tx: Prisma.TransactionClient): Promise<string> {
  const existing = await tx.cancellationPolicy.findUnique({ where: { code: QUOTE_ONLY_POLICY_CODE } });
  if (existing) return existing.id;
  const created = await tx.cancellationPolicy.create({
    data: {
      id: randomUUID(),
      code: QUOTE_ONLY_POLICY_CODE,
      name: "Confirmed at quotation",
      description: "This rate plan has no fixed price yet — refund and cancellation terms will be confirmed when you receive your quote. No refund is guaranteed before that.",
      rules: [],
    },
  });
  return created.id;
}

async function upsertRoomAndQuoteRatePlan(
  tx: Prisma.TransactionClient,
  hotelId: string,
  room: HotelCatalogRoom,
  summary: SeedHotelCatalogSummary,
  allowUpdate: boolean,
): Promise<void> {
  const status: ContentStatus = isRoomPublishable(room) ? "PUBLISHED" : "DRAFT";
  const data = {
    name: room.name,
    nameAr: room.nameAr ?? null,
    description: room.description ?? null,
    descriptionAr: room.descriptionAr ?? null,
    bedType: room.bedType ?? null,
    baseOccupancy: room.baseOccupancy ?? null,
    maxAdults: room.maxAdults ?? null,
    maxChildren: room.maxChildren ?? null,
    sizeSqm: room.sizeSqm ?? null,
    view: room.view ?? null,
    viewAr: room.viewAr ?? null,
    hasBalcony: room.hasBalcony ?? false,
    features: room.features ?? [],
    featuresAr: room.featuresAr ?? [],
    occupancyNotes: room.occupancyNotes ?? null,
    occupancyNotesAr: room.occupancyNotesAr ?? null,
    status,
  };

  const existing = await tx.room.findUnique({ where: { hotelId_code: { hotelId, code: room.code } } });
  let roomId: string;
  if (existing) {
    if (!allowUpdate) {
      summary.roomsSkipped.push(`${hotelId}/${room.code}`);
      return;
    }
    await tx.room.update({ where: { id: existing.id }, data });
    roomId = existing.id;
    summary.roomsCreated.push(`${hotelId}/${room.code} (updated)`);
  } else {
    const created = await tx.room.create({ data: { hotelId, code: room.code, ...data } });
    roomId = created.id;
    summary.roomsCreated.push(`${hotelId}/${room.code}`);
  }

  // Every room gets exactly one CONTACT_FOR_PRICE "quote on request" rate plan — no real commercial
  // price exists for any of this pass's imports, so basePricePerNight stays null rather than
  // carrying an invented placeholder (see RatePlan.basePricePerNight migration note).
  const policyId = await ensureQuoteOnlyPolicy(tx);
  await tx.ratePlan.upsert({
    where: { roomId_code: { roomId, code: "QUOTE" } },
    create: {
      roomId,
      code: "QUOTE",
      name: "Quote on request",
      mealPlan: "ROOM_ONLY",
      isRefundable: false,
      cancellationPolicyId: policyId,
      currency: "EGP",
      basePricePerNight: null,
      pricingMode: "CONTACT_FOR_PRICE",
      status,
    },
    update: allowUpdate ? { status } : {},
  });
}

/**
 * Imports the verified hotel catalog (3 mandatory properties + the Cairo/Giza shortlist — see
 * SOURCES.md). Idempotent and non-destructive by design:
 *  - A hotel slug that doesn't exist yet is always created.
 *  - A hotel slug that already exists is left untouched unless `options.update` is explicitly set —
 *    this is the "separate explicit update mode for verified catalog corrections" the import spec
 *    calls for, so a plain re-run can never silently overwrite an admin's edits.
 *  - Rooms follow the same rule, scoped to their hotel.
 *  - Nothing is ever deleted. The one pre-existing demo hotel this catalog supersedes in place
 *    (`four-seasons-cairo`) has its two stale demo rooms ARCHIVED (not deleted) in `--update` mode,
 *    preserving their historical BookingItem references while removing them from public listing.
 */
export async function seedHotelCatalog(prisma: PrismaClient, options: SeedHotelCatalogOptions = {}): Promise<SeedHotelCatalogSummary> {
  const { dryRun = false, update = false, only } = options;
  const summary = emptyLogger();

  const allEntries = [...MANDATORY_HOTELS, ...SHORTLIST_HOTELS];
  const entries = only && only.length > 0 ? allEntries.filter((e) => only.includes(e.slug)) : allEntries;

  if (entries.length === 0) {
    summary.errors.push(only ? `no catalog entry matched --only=${only.join(",")}` : "no catalog entries to import");
    return summary;
  }

  // ---- Validate everything before writing anything ----
  const destinationSlugs = [...new Set(entries.map((e) => e.destinationSlug))];
  const destinations = await prisma.destination.findMany({ where: { slug: { in: destinationSlugs } } });
  const destinationIdBySlug = new Map(destinations.map((d) => [d.slug, d.id]));
  for (const slug of destinationSlugs) {
    if (!destinationIdBySlug.has(slug)) summary.errors.push(`destination "${slug}" not found in the database — cannot import hotels targeting it`);
  }
  const seenSlugs = new Set<string>();
  for (const entry of entries) {
    if (seenSlugs.has(entry.slug)) summary.errors.push(`duplicate hotel slug in catalog data: ${entry.slug}`);
    seenSlugs.add(entry.slug);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) summary.errors.push(`hotel slug "${entry.slug}" is not a valid lowercase slug`);
    if (entry.starRating < 1 || entry.starRating > 5) summary.errors.push(`hotel "${entry.slug}" has an out-of-range starRating: ${entry.starRating}`);
    const seenRoomCodes = new Set<string>();
    for (const room of entry.rooms) {
      if (seenRoomCodes.has(room.code)) summary.errors.push(`duplicate room code "${room.code}" within hotel "${entry.slug}"`);
      seenRoomCodes.add(room.code);
    }
  }
  if (summary.errors.length > 0) {
    console.error("Hotel catalog validation failed — no changes were made:");
    for (const err of summary.errors) console.error(" -", err);
    return summary;
  }

  // ---- Import ----
  for (const entry of entries) {
    const destinationId = destinationIdBySlug.get(entry.destinationSlug)!;
    const existing = await prisma.hotel.findUnique({ where: { slug: entry.slug } });

    if (!existing) {
      console.log(`[create] ${entry.slug}${dryRun ? "  (dry run — no write)" : ""}`);
      summary.hotelsCreated.push(entry.slug);
      for (const room of entry.rooms) {
        const willPublish = isRoomPublishable(room);
        console.log(`  [room:create] ${room.code} → ${willPublish ? "PUBLISHED" : "DRAFT (name itself not yet confirmed)"}${dryRun ? "  (dry run)" : ""}`);
      }
      if (dryRun) {
        for (const room of entry.rooms) summary.roomsCreated.push(`${entry.slug}/${room.code}`);
      } else {
        await prisma.$transaction(
          async (tx) => {
            const hotel = await tx.hotel.create({ data: { slug: entry.slug, ...hotelData(entry, destinationId) } });
            for (const room of entry.rooms) {
              await upsertRoomAndQuoteRatePlan(tx, hotel.id, room, summary, true);
            }
          },
          // A hotel with many rooms is a lot of sequential round-trips — the default 5s interactive-
          // transaction timeout is fine on localhost but too short over a real network (production).
          { timeout: 60_000 },
        );
      }
      continue;
    }

    if (!update) {
      console.log(`[skip] ${entry.slug} already exists — rerun with --update to apply a verified catalog correction`);
      summary.hotelsSkipped.push(entry.slug);
      continue;
    }

    console.log(`[update] ${entry.slug}${dryRun ? "  (dry run — no write)" : ""}`);
    summary.hotelsUpdated.push(entry.slug);
    const archiveCodes = DEMO_ROOM_CODES_TO_ARCHIVE[entry.slug] ?? [];
    if (!dryRun) {
      await prisma.$transaction(
        async (tx) => {
          await tx.hotel.update({ where: { id: existing.id }, data: hotelData(entry, destinationId) });
          for (const code of archiveCodes) {
            const room = await tx.room.findUnique({ where: { hotelId_code: { hotelId: existing.id, code } } });
            if (room && room.status !== "ARCHIVED") {
              await tx.room.update({ where: { id: room.id }, data: { status: "ARCHIVED" } });
              summary.archivedStaleRooms.push(`${entry.slug}/${code}`);
              console.log(`  [archive] ${code} — superseded by verified real room categories; kept for historical bookings`);
            }
          }
          for (const room of entry.rooms) {
            await upsertRoomAndQuoteRatePlan(tx, existing.id, room, summary, true);
          }
        },
        { timeout: 60_000 },
      );
    } else {
      for (const code of archiveCodes) summary.archivedStaleRooms.push(`${entry.slug}/${code}`);
      for (const room of entry.rooms) summary.roomsCreated.push(`${entry.slug}/${room.code}`);
    }
  }

  return summary;
}
