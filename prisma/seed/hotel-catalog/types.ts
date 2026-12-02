/** A single verified or shortlisted room/suite category. Numeric specs are left undefined when no
 *  source confirmed them — never filled with a plausible-looking guess (see SOURCES.md). A real,
 *  verified room NAME is what gates publishing (see `isRoomPublishable` in run.ts) — missing specs
 *  stay null on an otherwise-published room rather than blocking publication. Use `forceDraft` for
 *  the rarer case where even the name itself came from a lower-confidence source. */
export interface HotelCatalogRoom {
  /** Unique within the hotel; also used as the stable upsert key. */
  code: string;
  name: string;
  nameAr?: string;
  description?: string;
  descriptionAr?: string;
  view?: string;
  viewAr?: string;
  sizeSqm?: number;
  bedType?: string;
  baseOccupancy?: number;
  maxAdults?: number;
  maxChildren?: number;
  hasBalcony?: boolean;
  features?: string[];
  featuresAr?: string[];
  /** Free-form fallback for a real, sourced detail that doesn't fit the flat fields above (e.g. "2
   *  bedrooms, 1 kitchen" from a source that didn't give an adult/child capacity number). */
  occupancyNotes?: string;
  occupancyNotesAr?: string;
  /** Forces DRAFT even if specs above happen to be fully populated later. Defaults to true whenever
   *  any of bedType/baseOccupancy/maxAdults is missing. */
  forceDraft?: boolean;
}

export interface HotelCatalogEntry {
  /** Stable upsert key — must never change once imported. */
  slug: string;
  name: string;
  nameAr?: string;
  destinationSlug: "cairo" | "giza" | "hurghada";
  propertyType: "HOTEL" | "RESORT";
  /** 1–5; see SOURCES.md for how each entry's rating was decided. */
  starRating: number;
  addressLine: string;
  governorate?: string;
  district?: string;
  latitude?: number;
  longitude?: number;
  websiteUrl?: string;
  description: string;
  descriptionAr?: string;
  checkInTime: string;
  checkOutTime: string;
  amenities: string[];
  amenitiesAr?: string[];
  /** Ops-only supplier contact — never read by any public endpoint. */
  internalContact?: { phone?: string; email?: string };
  /** PUBLISHED only once hotel-level facts are genuinely verified (see SOURCES.md); the shortlist
   *  entries stay DRAFT until deepened. */
  status: "PUBLISHED" | "DRAFT";
  rooms: HotelCatalogRoom[];
}
