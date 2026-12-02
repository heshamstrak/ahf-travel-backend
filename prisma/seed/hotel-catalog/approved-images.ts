import type { ImageCandidate } from "./images";

/**
 * Every entry here was individually verified by reading its specific Wikimedia Commons file page —
 * exact license template, credited author, and confirmed subject (via the file's Wikidata "depicts"
 * statement and/or its own description) — not a guess from a filename or a category listing. See
 * SOURCES.md / IMAGE_CANDIDATES.md for the full per-file verification notes and the files that were
 * found but NOT imported (wrong hotel, ambiguous framing, or too low-resolution).
 *
 * All images are HOTEL-level (exterior/interior-generic) — no Commons photo could be confidently
 * attributed to one specific ROOM category for either hotel below, so none are attached as ROOM
 * images. Every other hotel in this catalog was individually searched on Commons this pass and had
 * no usable result (see SOURCES.md) — this list only grows as more hotels are confirmed to have a
 * genuine, rights-clear source, it does not represent "the rest weren't checked."
 */
export const APPROVED_IMAGES: ImageCandidate[] = [
  // ---- Four Seasons Hotel Cairo at Nile Plaza ----
  {
    hotelSlug: "four-seasons-cairo",
    url: "https://upload.wikimedia.org/wikipedia/commons/9/98/Cairo_-_Garden_City_-_Four_Seasons_Hotel_from_the_Nile.JPG",
    isCover: true,
    altText: "Four Seasons Hotel Cairo at Nile Plaza, exterior view from the Nile",
    attribution: "Photo: Daniel Mayer / Wikimedia Commons, CC BY-SA 4.0",
    licenseCode: "CC-BY-SA-4.0",
    width: 2257,
    height: 2144,
  },
  {
    hotelSlug: "four-seasons-cairo",
    url: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Four_Seasons_Hotel_in_Cairo.JPG",
    isCover: false,
    altText: "Four Seasons Hotel Cairo at Nile Plaza, exterior",
    attribution: "Photo: MusikAnimal / Wikimedia Commons, CC BY-SA 4.0",
    licenseCode: "CC-BY-SA-4.0",
    width: 6000,
    height: 4000,
  },
  {
    hotelSlug: "four-seasons-cairo",
    url: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Four_Seasons_Hotel_in_Cairo_2.JPG",
    isCover: false,
    altText: "Four Seasons Hotel Cairo at Nile Plaza, exterior",
    attribution: "Photo: MusikAnimal / Wikimedia Commons, CC BY-SA 4.0",
    licenseCode: "CC-BY-SA-4.0",
    width: 6000,
    height: 4000,
  },
  {
    hotelSlug: "four-seasons-cairo",
    url: "https://upload.wikimedia.org/wikipedia/commons/3/3e/Egypt%2C_Cairo%2C_Four_Seasons_Hotel_and_Grand_Hyatt_Cairo_-_panoramio.jpg",
    isCover: false,
    altText: "Four Seasons Hotel Cairo at Nile Plaza, river-front view (Grand Hyatt Cairo also visible)",
    attribution: "Photo: Alx R / Wikimedia Commons, CC BY 3.0",
    licenseCode: "CC-BY-3.0",
    width: 3008,
    height: 2000,
  },

  // ---- InterContinental Cairo Semiramis ----
  {
    hotelSlug: "intercontinental-cairo-semiramis",
    url: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Cairo_-_Garden_City_-_Semiramis_InterContinental_Cairo.JPG",
    isCover: true,
    altText: "InterContinental Cairo Semiramis, exterior",
    attribution: "Photo: Daniel Mayer / Wikimedia Commons, CC BY-SA 4.0",
    licenseCode: "CC-BY-SA-4.0",
    width: 2532,
    height: 2394,
  },
  {
    hotelSlug: "intercontinental-cairo-semiramis",
    url: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Sitting_room_in_suite_at_Semiramis_InterContinental_Hotel_Cairo.JPG",
    isCover: false,
    altText: "A guest suite's sitting room at InterContinental Cairo Semiramis (specific room category not yet confirmed)",
    attribution: "Photo: Daniel Mayer / Wikimedia Commons, CC BY-SA 3.0",
    licenseCode: "CC-BY-SA-3.0",
    width: 3264,
    height: 2156,
  },
  {
    hotelSlug: "intercontinental-cairo-semiramis",
    url: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Suite_at_Semiramis_InterContinental_Hotel_Cairo.JPG",
    isCover: false,
    altText: "A guest suite at InterContinental Cairo Semiramis (specific room category not yet confirmed)",
    attribution: "Photo: Daniel Mayer / Wikimedia Commons, CC BY-SA 3.0",
    licenseCode: "CC-BY-SA-3.0",
    width: 3264,
    height: 2190,
  },
  {
    hotelSlug: "intercontinental-cairo-semiramis",
    url: "https://upload.wikimedia.org/wikipedia/commons/d/df/Bathroom_in_suite_at_Semiramis_InterContinental_Hotel_Cairo.JPG",
    isCover: false,
    altText: "A guest suite's bathroom at InterContinental Cairo Semiramis (specific room category not yet confirmed)",
    attribution: "Photo: Daniel Mayer / Wikimedia Commons, CC BY-SA 3.0",
    licenseCode: "CC-BY-SA-3.0",
    width: 3264,
    height: 2448,
  },
];
