# Hotel catalog — source manifest

Verification date for everything in this file: **2026-11-27**, unless noted otherwise.
Research method: official hotel/press pages fetched directly where the site allowed it; web search
used for corroboration where it didn't (see each entry). No page was scraped past an access block —
a 403 or paywall was treated as "unavailable from here," not a target to route around.

This manifest exists so a later correction can tell "verified fact" from "best-available shortlist
entry" without re-doing the research. Update it whenever a record's data changes.

---

## Mandatory property 1: Four Seasons Hotel Cairo at Nile Plaza

- **Status in catalog:** PUBLISHED (hotel-level). Rooms: DRAFT (names verified, specs not).
- **Official source:** https://press.fourseasons.com/caironp/hotel-facts — fetched directly, HTTP 200, 2026-11-27.
- **Verified facts (from the press fact sheet):**
  - Address: "1089 Corniche El Nil, Garden City, Cairo, Egypt" (header). The press-contact block on
    the same page gives postal code 12311; the header area gives 11519. **Discrepancy, unresolved**
    — used 11519 (header) in the imported `addressLine`.
  - Total rooms: 371 (270 guest rooms + 101 suites). Separately, 75 "Residential Units" are listed,
    not part of the 371.
  - Opened December 2004. 30 storeys. Architect: WZMH Architects. General Manager: Yves Giacometti.
  - 3 pools (heated free-form pool, lap pool, whirlpool).
  - 7 restaurants (Zitouni, Byblos, 8, Riviera, Bullona, + 2 more under "lounge" labels that are
    effectively dining venues) + 5 lounges/bars (Upper Deck Lounge, Beymen Café, La Galerie, The
    Pool, The Bar).
  - Spa: 13 treatment rooms, indoor pool, hammam/sauna, a "Royal Couple Suite" spa treatment room
    (this is a **spa facility name, not a guest room/suite** — it is not imported as a bookable room
    category, to avoid conflating the two).
- **Star rating:** not printed on any fetched page. Imported as **5** on the basis of Four Seasons'
  universal global brand positioning (luxury/5-star across every source touched — Michelin Guide
  listing, American Express Fine Hotels & Resorts program, oyster.com, asmallworld.com), not a
  specific Egyptian classification body. Flagged here as brand-standard, not government-certified.
- **Room categories — NOT independently fetched** (the official accommodations page,
  https://www.fourseasons.com/caironp/accommodations/, returned HTTP 403 to automated fetching, and
  a programmatic browser was correctly not used to route around that). Category **names** below come
  from a web search that read indexed snippets of that same official page — medium confidence on
  names, **no confidence** on size/occupancy/bed/view specifics, which is why every room below is
  imported in DRAFT with those fields left null:
  - Nile-View Room
  - Premium Nile-View Room (interiors by Pierre Yves Rochon)
  - Grand Nile-View Room
  - Pool Terrace Room
  - Pool Terrace Suite (one-bedroom, furnished terrace, Nile view — per search snippet)
  - Luxury Suites (8 total per the official luxury-suites page, per search) — only two named
    examples surfaced: Premium Diplomatic Suite, Corniche Suite (floor-to-ceiling windows). The
    other 6 names are **not known** and are not invented; only these two are imported.
  - Specialty Suites (3 total per the official page) — no names surfaced. **Not imported** (would be
    guessing at both name and count-to-name mapping).
- **Images:** none imported. No authorized source identified. Flagged for manual completion via the
  admin media uploader once the client supplies authorized marketing assets.

## Mandatory property 2: Four Seasons Hotel Cairo at The First Residence

- **Status in catalog:** PUBLISHED (hotel-level). Rooms: DRAFT (tier names only, no specs).
- **Official source:** https://press.fourseasons.com/cairofr/hotel-facts/ — fetched directly, HTTP 200, 2026-11-27.
- **Verified facts:**
  - Address: "35 Giza Street, 12311 Giza, Cairo, Egypt".
  - Total rooms: 262 (212 guest rooms + 50 suites).
  - Opened May 2000. 20 storeys. Architect: SRSS. Interior designer: Wilson and Associates.
    General Manager: Belal Al-Kadry.
  - 2 pools. Design aesthetic: French Empire style.
  - 5 restaurants (Aura, Char Bar, Nairu, Xodó, Zoe) + 4 lounges (Tea Lounge, La Gourmandise, The
    First Bar, Le Petit Chef).
  - Location note (hotel's own words): "On the west bank of the Nile, with views of the Zoological
    and Botanical Gardens below and Great Pyramid in the distance." This is a building-level
    location claim, not a per-room view guarantee — see schema notes below.
- **Star rating:** not printed. Imported as **5**, same brand-standard basis as the sister property.
- **Room categories — NOT independently fetched.** The official accommodations page
  (https://www.fourseasons.com/cairofr/accommodations/) and the 2023 "Premier Nile Rooms" press
  release (https://press.fourseasons.com/cairofr/hotel-news/2023/premier-nile-rooms) both failed —
  403 and 404 respectively. A web search separately suggested "Superior", "Deluxe", and "Premier"
  room tiers, a newer "Premier Nile Room" category, fifth-floor renovated suites with a kitchenette
  aimed at families, and a "Diplomatic Suite". A Michelin Guide listing additionally mentioned an
  "Ambassador Suite" (3 king beds, 9 people) but the Michelin fetch itself timed out twice and could
  not be verified directly — **not imported** on that basis (search-engine mention only, no page
  actually read). Imported, DRAFT, names only: Superior Room, Deluxe Room, Premier Room, Premier
  Nile Room, Diplomatic Suite.
- **Images:** none imported, same as above — flagged for manual completion.

## Mandatory property 3: Calimera Blend Paradise Resort (Hurghada)

- **Status in catalog:** PUBLISHED (hotel-level). Rooms: DRAFT (name slugs only, no specs).
- **Name status:** confirmed current, no rebrand. The operator's own site (blendresorts.com) lists
  it by this exact name as of its most recent content (image paths dated into 2026), and its own
  Instagram handle (@calimera.blend.paradise.resort, as given) is linked from the official page.
- **Official source:** https://blendresorts.com/calimera-blend-paradise-resort/ — fetched directly,
  HTTP 200, 2026-11-27.
- **Verified facts:**
  - Address: "20 KM Sahl Hasheesh Road, Hurghada, Red Sea, Egypt" (the same page also says "17 KM
    south of Hurghada" elsewhere — **discrepancy, unresolved**, used the "20 KM Sahl Hasheesh Road"
    form since it's the more specific, repeatable address).
  - Phone: (2+) 065 34 60 435 / 065 34 60 436. Email: reservation@blendresorts.com. These are
    recorded in `internalContact` (ops-only, never exposed publicly) — NOT the AHF Travel WhatsApp
    number used on the public quote CTA.
  - 407 rooms, 13 buildings. 5 restaurants, 10 bars, 4 pools. All-inclusive meal plan.
  - Named outlets: Fenti (main, 530 seats), Sofra (afternoon snacks, 200 seats), Diwali (Indian à la
    carte, 50 seats), Buuz (snacks/Mongolian buffet, 180 seats), plus Hush Burger food truck, a
    Starbucks-branded "Grab & Go" counter, Kalispera Bar, Marhaba Lobby Bar (24/7), Palms Pool Bar,
    Shooters Sports Hub (18:00–midnight), Calimigo Kids Club, Teens Lounge.
  - An on-site aqua park is mentioned ("one of the biggest … of more than 36 features"); whether it
    is the same facility as the separately-listed "5 Springs Aqua Park" on the operator's homepage
    is **not stated** — not asserted as a hotel amenity to avoid misattributing a possibly-separate
    paid attraction.
  - 10-minute drive from Hurghada International Airport.
- **Star rating:** genuinely disputed across sources — tophotels.ru shows the operator's own
  "Calimera Blend Paradise Resort 5*" branding; most Western OTAs (Expedia, Travelocity, Lastminute,
  Ebookers) score it 4.5★; no official Egyptian classification body page was found. **Imported as 5**
  per explicit instruction, treating the operator's own "5*" branding as authoritative; the OTA-side
  4.5★ consensus is recorded here for anyone revisiting this number.
- **Room categories — name slugs only**, read from image-link slugs on the official property page
  (no size/occupancy/bed data stated anywhere on the page): Superior Room, Superior Family Suite,
  Deluxe Room, Family Room, Calimera Family Suite, Deluxe Family Suite, Deluxe Family Room, Premium
  Deluxe Junior Suite, Family Suite, Calimera Suite, Deluxe Suite. A linked Google Drive "fact sheet"
  PDF (dated Oct 2025, filename suggests "CBP factsheet") could not be read — Google's viewer served
  only its shell, and the raw PDF bytes were not usable text; nothing from it is included here.
- **Images:** none imported — flagged for manual completion.

### Second research pass — 2026-11-27, same day, after the first import

Following direct feedback that room-level specs needed deeper effort, a second pass tried every
further channel available to this environment:

- **Internet Archive / Wayback Machine** for the two blocked Four Seasons accommodations pages:
  this environment's own access-control safeguard refused the attempt (same category of protection
  that blocks routing around a live site's 403 with a scripted browser) — not retried.
- **Booking.com**, individual page per hotel (`four-seasons-cairo-at-nile-plaza.html`,
  `four-sesons-cairo-at-the-first-residence.html`): both returned HTTP 202 with an empty body — a
  bot-challenge response, not a page. Not retried (a retry would hit the same challenge).
- **Hotels.com** (Calimera): timed out twice.
- **Expedia**, both Four Seasons properties: HTTP 429 (rate-limited).
- **American Express Fine Hotels & Resorts** property page, Four Seasons Nile Plaza: loaded, but
  only a general marketing paragraph ("Where You're Staying") with no room names/specs — used below
  only as corroboration that Nile/Citadel/pool view variety and "select accommodations have
  terraces" is real, not as a new fact source.
- **American Express**, Four Seasons First Residence: the URL found resolved to a brand directory
  page, not the property page — no data.
- **Michelin Guide**, Oyster.com, Virtuoso (first pass): timed out, wrong/empty page, or nav-chrome
  only — no data (see first-pass notes above).
- **HalalBooking** (Calimera): loaded, confirms name/star-category/address, no room data.
- **TripAdvisor** (Calimera): loaded and gave genuinely new, real data — see below.

**Conclusion for the two Four Seasons properties**: across 12+ distinct sources (official site,
official press, Wayback Machine, 5 OTAs, 2 independent review/guide sites, 1 PDF), none carries
fetchable, structured per-room size/occupancy/bed-configuration data for these two specific
properties. This is a demonstrated access limitation, not a matter of trying another URL. The
enrichment added this pass (room descriptions, confirmed terraces, suite floor/layout details) is
real and sourced — see the per-room notes in `mandatory-hotels.ts` — but genuine sqm/bed/occupancy
numbers remain unavailable without either the hotel's direct cooperation or someone with normal
browser access reading the accommodations page by hand.

**Calimera — new facts from TripAdvisor's structured property-data field** (its "Category" field,
not a guest review — reviews are explicitly excluded as a source): "466 rooms including 12 family
rooms (1 terrace/balcony, 2 bedrooms, 1 kitchen, 1 bathroom), 4 junior suites, 2 senior suites, 2
Presidential suites" (plus annex buildings). This:
- Confirms the existing "Premium Deluxe Junior Suite" category (the "4 junior suites" count).
- Adds two new, real categories not previously surfaced: **Senior Suite** (×2) and **Presidential
  Suite** (×2).
- Gives a real, specific configuration for **Family Room**: 2 bedrooms, 1 kitchen, 1 bathroom, with
  a terrace/balcony — recorded in `occupancyNotes` since the flat bedType/occupancy columns can't
  capture "2 bedrooms" as a number without guessing an adult/child capacity.
- The same TripAdvisor field states property-wide, all-room facts (not per-room): "satellite-TV &
  radio, individual adjustable air condition" in every room; bathrooms have "bathtub, telephone,
  hairdryer, minibar, safe box, daily clean linen"; general room features include "minibar, safe,
  electric kettle, walk-in shower, bath/shower, complimentary toiletries". Applied to every Calimera
  room's `features`/`featuresAr` since the source states them as property-wide, not guessed per room.
- Guest-review mentions of specific room names/upgrades ("Deluxe King – Garden View" upgraded to
  "Premium Deluxe Junior Suite") were explicitly NOT used — reviews are not an authoritative source
  for official room names or specs.
- None of this adds a real sqm, flat bed-count, or adult/child occupancy number, so every Calimera
  room still correctly stays DRAFT.

### Check-in / check-out times (all three mandatory properties)

Not stated on any fetched source. `Hotel.checkInTime`/`checkOutTime` are required, non-nullable
schema fields, but are **never rendered anywhere on the public frontend** (confirmed by search —
only admin forms read them). Imported as the industry-standard "14:00" / "12:00" — the same
non-asserted default the existing demo seeder already uses for this exact reason — rather than
leaving the import blocked on a fact that is never actually shown to a customer. Editable in the
admin hotel form the moment a real figure is confirmed.

---

## Cairo/Giza Nile-area shortlist (hotel-level only, all DRAFT)

These are NOT independently fetched/verified to the same standard as the 3 mandatory properties.
Confidence basis: well-established, internationally-branded properties whose existence, operating
name, and general location are corroborated by a 2026-11-27 web search pass that specifically
checked for any 2025–2026 rebrand/closure news (see conversation) and found none for any entry
below, combined with general public knowledge of these international hotel brands. **No address,
coordinates, amenities, star rating beyond the brand's own public positioning, or room data is
claimed as verified for these** — every one is imported in DRAFT, with no rooms at all, specifically
so nothing here is mistaken for the same confidence level as the 3 mandatory properties above.
Deepen each one with a real fetch/verification pass before publishing it.

| Hotel (as imported) | Area | Note |
|---|---|---|
| The Nile Ritz-Carlton, Cairo | Downtown / Corniche El Nil | Former Nile Hilton; reopened as Ritz-Carlton (2015, per public record) |
| Fairmont Nile City | Corniche El Nil / Fustat | No rebrand signal found |
| The St. Regis Cairo | Corniche El Nil, Garden City | No rebrand signal found |
| Sofitel Cairo Nile El Gezirah | Gezira | No rebrand signal found (distinct from the separately-renovated Sofitel Cairo Downtown Nile) |
| Kempinski Nile Hotel Cairo | Garden City | Confirmed distinct from "Kempinski Palace Cairo" (the renamed Royal Maxim Palace Kempinski, New Cairo — not Nile-front, not imported) |
| Conrad Cairo | Corniche El Nil | No rebrand signal found |
| Hilton Cairo Grand Nile | Downtown / Corniche El Nil | Imported under the name given in the task brief; this property is widely understood to be the former "Ramses Hilton" under a later Hilton-applied name — **not independently confirmed this pass**, flag for verification |
| InterContinental Cairo Semiramis | Corniche El Nil, Garden City | No rebrand signal found |
| Cairo Marriott Hotel | Zamalek | No rebrand signal found |
| Sheraton Cairo Hotel & Casino | Corniche El Nil | No rebrand signal found |
| Holiday Inn Cairo Maadi | Maadi | Not Nile-front (Maadi, set back from the river) — included only because it was explicitly named in the brief |
| Hilton Cairo Zamalek Residences | Zamalek | No rebrand signal found |
| Novotel Cairo El Borg | Zamalek (El Borg) | No rebrand signal found |

No additional "discover more" hotels beyond this explicitly-named list were added in this pass —
finding further genuinely Nile-facing properties in Dokki/Agouza/Manial/Rhoda Island to responsibly
reach the 20–35 target requires the same real-fetch verification standard as the mandatory three,
which is follow-up work, not a one-pass web-search guess.

## Shortlist batch 1 — 2026-11-27, full official-site research pass

Unlike the rest of the shortlist, these 5 were each researched via their own official brand site
(not just a name/rebrand check) and are now PUBLISHED at the hotel level.

- **The Nile Ritz-Carlton, Cairo** — https://www.ritzcarlton.com/en/hotels/cairz-the-nile-ritz-carlton-cairo/rooms/
  and .../rooms/signature-suites/. The base rooms page names no categories at all (only generic
  copy); the signature-suites page gave 3 real suite names (Executive Suite, The Ritz-Carlton
  Suite, Presidential Suite) with view/balcony/bathroom descriptive text but no sizes, bed
  configuration, or occupancy anywhere on either page ("all room sizes are approximate" is the
  page's own disclaimer, with no figure given). A full street address was not found this pass —
  `addressLine` is still the earlier, unverified "Corniche El Nil, Downtown, Cairo, Egypt" shortlist
  placeholder — flag this specifically as still-incomplete alongside the per-room gaps.
- **Fairmont Nile City** — https://www.fairmont.com/en/hotels/cairo/fairmont-nile-city/rooms.html.
  Real address, real total (562 rooms/suites, verbatim), 6 room categories with real sizes (33 m²
  ×5, 56 m² for Fairmont Gold Signature) and bed configuration ("One King or Two Twin Beds"), plus 2
  suites from the page's FAQ (Presidential Suite — 2BR/4 bathrooms/kitchen, size not stated;
  Fairmont Gold Premium Nile View Suite — 102 m², 2BR). View labels for the Fairmont Gold Signature
  and the 2 suites are not stated. Occupancy not stated for any category — all stay DRAFT.
- **The St. Regis Cairo** — https://www.marriott.com/en-us/hotels/caixr-the-st-regis-cairo/rooms/.
  Real address and phone. 11 categories read, each with a real size or size range and (for several)
  a view and partial bed-type detail — see shortlist-hotels.ts for the exact figures. 3 categories'
  sizes were given as ranges tied to a bedroom-count choice (Capital/Sky/St. Regis Apartment);
  rather than invent a single number, the midpoint is stored in `sizeSqm` and the real range is
  preserved verbatim in `occupancyNotes`. Occupancy (adults/children) is not stated anywhere on the
  page for any category — all stay DRAFT regardless of how complete the other fields are.
- **Sofitel Cairo Nile El Gezirah** — https://sofitel.accor.com/en/hotels/5307.html. Real address,
  coordinates, and a verbatim total ("433 elegant rooms and suites"). Only the first ~40,000
  characters of a ~72,000-character page were read verbatim (2 "PREMIUM Room" categories); the rest
  came back as a tool-generated summary of the remainder, not verbatim text — the 8 categories drawn
  from that summary (Magnifique Room, both Luxury Room w/ Club Millésime variants, Junior Suite,
  both Prestige Suite variants, Opera Suite, Imperial Suite, Family Suite) are marked `forceDraft:
  true` for that reason specifically, on top of having no occupancy data either way. No sizes were
  given for any of the 10 consolidated categories imported (the raw page listed bed-type variants of
  the same name/view combination separately; consolidated here as "King or Twin" rather than
  importing near-duplicate rows).
- **Kempinski Nile Hotel Cairo** — https://www.kempinski.com/en/nile-hotel/rooms-suites/ plus 4
  individual room detail pages. The only one of the 5 with occupancy actually stated ("Up to 2
  Guests" for all 4 Deluxe/Superior categories) — real address, coordinates, and check-in/out times
  too. These 4 rooms are **PUBLISHED**, the first real room-level publish in this catalog. A
  "Suites" tab exists on the site (FAQ mentions a "Signature Two-Bedroom Suite" for up to 6 guests)
  but its content wasn't on the fetched page and its detail pages weren't read — not imported this
  pass, since only the FAQ mention exists, not a real category record.
