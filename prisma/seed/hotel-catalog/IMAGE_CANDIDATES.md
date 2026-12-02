# Image candidate manifest — pending admin review and import

Nothing here has been imported. These are **real, individually-sourced candidate URLs** pulled
directly from official hotel websites/CDNs (not Wikimedia Commons, not stock photography) —
collected for an admin to review in the new "Import from URL" tool (`ImageManager.tsx`, admin
hotel/room pages → Images → "Import from a URL instead"), which requires an explicit, per-image
usage-rights confirmation before anything is written. **No URL below should be imported without
that confirmation being genuinely true** — none of these pages state a reuse licence; they are
ordinary copyrighted marketing material, and "first-party" does not mean "free to reuse."

Columns: **Hotel · Room category · Direct image URL (click to preview) · Source page · Dimensions
· Suggested placement · Permission status**.

---

## Kempinski Nile Hotel Cairo — real, per-room, high confidence

Every URL below is confirmed room-specific (fetched from that room's own detail page). Base CDN
prefix `https://storage.kempinski.com/cdn-cgi/image/w=1920,f=auto,fit=scale-down,g=auto/` + path.

| Room category | Image URL (path only; prepend the prefix above) | Dimensions | Placement | Permission |
|---|---|---|---|---|
| Nile Deluxe Room | `ki-cms-prod/images/1/1/4/5/65411-1-eng-GB/6aa81e2d0ed4-73654907_4K.jpg` | rendered 1920w (original size not stated) | **Cover** candidate | Not granted — kempinski.com, © Kempinski Hotels, no licence stated |
| Nile Deluxe Room | `ki-cms-prod/images/1/4/4/5/65441-1-eng-GB/5656e8f3c3d7-73654909_4K.jpg` | 1920w | Gallery | Not granted |
| Nile Deluxe Room | `ki-cms-prod/images/1/8/3/5/65381-1-eng-GB/3f1c83f0df62-73654905_4K.jpg` | 1920w / 960w | Gallery | Not granted |
| Nile Deluxe Room | `ki-cms-prod/images/1/7/4/5/65471-1-eng-GB/7de3c79b31e6-73654901_4K.jpg` | 1920w | Gallery | Not granted |
| Madina Deluxe Room | `ki-cms-prod/images/1/2/3/5/65321-1-eng-GB/7b4e9f1a8b79-73654991_4K.jpg` | 1920w | **Cover** candidate | Not granted |
| Madina Deluxe Room | `ki-cms-prod/images/1/5/3/5/65351-1-eng-GB/3598de4d3292-73654993_4K.jpg` | 1920w / 960w | Gallery | Not granted |
| Nile Superior Room | `ki-cms-prod/images/1/0/5/5/65501-1-eng-GB/a5a16fc94036-73654903_4K.jpg` | 1920w | **Cover** candidate | Not granted |
| Madina Superior Room | `ki-cms-prod/images/1/7/3/6/66371-1-eng-GB/0a4b06be4fb9-73655433_4K.jpg` | 1920w | **Cover** candidate | Not granted |

Source pages: https://www.kempinski.com/en/nile-hotel/rooms-suites/ and its 4 room detail pages
(`.../rooms/nile-deluxe-room`, `madina-deluxe-room`, `nile-superior-room`, `madina-superior-room`).
Fetched 2026-11-27. No licence/terms text found on these pages (only a `/legal` link, not fetched).
**Required action:** contact Kempinski directly (hotel reservations line, or corporate press
office) before using any of these.

---

## Fairmont Nile City — real, but shared across room types (lower per-room confidence)

Source: https://www.fairmont.com/en/hotels/cairo/fairmont-nile-city/rooms.html (Adobe Scene7 CDN,
`https://m.ahstatic.com/is/image/accorhotels/<id>`). **Caveat:** several room *types* on this page's
own room-card grid reuse the identical image id — this is the page's own doing, not a mistake in
this research, but it means the same photo would appear under 2–3 different room names if imported
as-is.

| Room category | Image id (append to the base URL above) | Dimensions | Placement | Permission |
|---|---|---|---|---|
| Fairmont City View Room | `HCM_P_3617371:3by2` | 335×223 (resizer query string; original unknown) | Gallery | Not granted — accor.com/Fairmont, no licence stated |
| Deluxe Partial Nile View Room | `HCM_P_3617371:3by2` (shared with City View) | 335×223 | Gallery | Not granted |
| Deluxe Full Nile View Room | `aja_p_5280-25:3by2` | 335×223 | **Cover** candidate | Not granted |
| Deluxe Premier Partial Nile View Room | `HCM_P_3617371:3by2` (shared) | 335×223 | Gallery | Not granted |
| Deluxe Premier Full Nile View Room | `aja_p_5280-25:3by2` (shared with Deluxe Full Nile View) | 335×223 | Gallery | Not granted |
| Fairmont Gold Signature Room | `aja_p_5834-39:3by2` | 335×223 | **Cover** candidate | Not granted |

Hotel-level candidates (not room-specific, larger 943×1178 crops available): `aja_p_5280-49`,
`HCM_P_3398567`, `HCM_P_3537536`, `HCM_P_9821248`, `HCM_P_1234928`, `HCM_P_9110661`, `HCM_P_5450084`
(append `:8by10` and use the base URL). Only the first ~40,000 characters of this page were read
verbatim; the room-detail subpages (e.g. `.../rooms/kgd.room.html`) were not fetched and may hold
additional, non-shared photos per room — worth a follow-up fetch before finalizing which rooms get
which photo. No licence/terms text found. **Required action:** contact Fairmont/Accor directly.

---

## Sofitel Cairo Nile El Gezirah — 2 verified, 10 lower-confidence

Source: https://sofitel.accor.com/en/hotels/5307.html (same Accor CDN as Fairmont). Base URL
`https://m.ahstatic.com/is/image/accorhotels/<id>:3by2?fmt=jpg&op_usm=1.75,0.3,2,0&resMode=sharp2&iccEmbed=true&icc=sRGB&dpr=on,1.5&wid=335&hei=223&qlt=80`.

**Verified verbatim** (read directly from the page, high confidence):

| Room category | Image id | Placement | Permission |
|---|---|---|---|
| Premium Room (1 King, Partial Nile View) | `HCM_P_3724954` | Gallery | Not granted — accor.com/Sofitel, no licence stated |
| Premium Room (2 Twin, Partial Nile View) | `HCM_P_8749382` | Gallery | Not granted |

**From a tool-summarized, not independently re-verified portion of the same page** (flagged lower
confidence — confirm each against the live page before using):

| Room category | Image id |
|---|---|
| Luxury Room, Full Nile View | `HCM_P_9250910` |
| Luxury Room, Full Nile View (twin) | `HCM_P_9928611` |
| Magnifique Room, Panoramic Nile View (king) | `HCM_P_7714552` |
| Magnifique Room, Panoramic Nile View (twin) | `HCM_P_9509594` |
| Luxury Room w/ Club Millésime, Full Nile View (king) | `HCM_P_9250910` (same id as plain Luxury Room — needs confirming) |
| Luxury Room w/ Club Millésime, Full Nile View (twin) | `HCM_P_9928611` (same concern) |
| Junior Suite, Partial Nile View | `HCM_P_9379652` |
| Prestige Suite w/ Club Millésime, Full Nile View | `HCM_P_5298428` |
| Prestige Suite w/ Club Millésime, Panoramic Nile View | `HCM_P_9338631` |
| Opera Suite, Panoramic Nile View | `aja_p_6071-49` |
| Imperial Suite, Panoramic Nile View | `HCM_P_8055253` |
| Family Suite, Panoramic Nile View | `HCM_P_7926741` |

No licence/terms text found. **Required action:** contact Accor/Sofitel directly; re-verify the
summarized rows against the live page before import.

---

## The St. Regis Cairo (Marriott) — no usable image URLs found

https://www.marriott.com/en-us/hotels/caixr-the-st-regis-cairo/rooms/ lazy-loads every room image
via JavaScript — the fetched HTML only contains inline base64 placeholder pixels, not real URLs.
Getting real images from this page would require a JS-rendering browser session against marriott.com,
which this pass did not attempt (same access-restriction boundary as everywhere else). **No
candidates to list for this hotel** — would need either a human to copy image URLs directly from
their own browser's dev tools, or a different, authorized source (e.g. a press kit).

---

## Four Seasons Hotel Cairo at Nile Plaza / at The First Residence — still nothing found

press.fourseasons.com's "photos-and-videos" pages for both properties carry no real photo gallery,
only small press-release thumbnails. Both link to Four Seasons' own Image Library
(`https://www.1.fourseasons.com/apps/image_library2.weml`), not fetched this pass — likely requires
a press/partner login. **Required action:** a human should open that URL directly, or contact the
properties' PR contacts (Nile Plaza: hibba.bilal@fourseasons.com / sherry.adel@fourseasons.com;
First Residence: eman.yasaky@fourseasons.com / mariam.mohsen@fourseasons.com).

Already imported (verified, free-licensed, Wikimedia Commons — see the main report): 4 hotel-level
exterior photos for `four-seasons-cairo`. No per-room candidates exist from any source checked.

---

## Calimera Blend Paradise Resort — 5 real, room-mapped candidates (first-party, unlicensed)

Source: https://blendresorts.com/calimera-blend-paradise-resort/, fetched 2026-11-27. First-party
(the resort operator's own site) but marked "All Rights Reserved" with no reuse grant.

| Room category (catalog code) | Image URL | Placement | Permission |
|---|---|---|---|
| `superior-room` | https://blendresorts.com/wp-content/uploads/2025/08/CBP-Superior-Room-2.png | Cover candidate | Not granted — contact reservation@blendresorts.com |
| `deluxe-room` | https://blendresorts.com/wp-content/uploads/2023/06/CBP-deluxe-room.png | Cover candidate | Not granted |
| `family-room` | https://blendresorts.com/wp-content/uploads/2023/06/CBP-family-room.png | Cover candidate | Not granted |
| `superior-family-suite` | https://blendresorts.com/wp-content/uploads/2024/01/CBP-superior-family-suite.png | Cover candidate | Not granted |
| `calimera-suite` | https://blendresorts.com/wp-content/uploads/2024/01/CBP-calimera-suite.png | Cover candidate | Not granted |

No first-party candidate found for the other 8 room categories (only an unattributable generic
8-image collage exists for those). Hotel-level restaurant/bar/kids-club photography also exists in
bulk on the same page (Fenti, Sofra, Diwali, Buuz, Kalispera Bar, Palms Pool Bar, Calimigo Kids
Club, Teens Lounge) — same permission requirement, not listed individually here for brevity.

---

## Remaining 8 shortlist hotels (Conrad Cairo, Hilton Cairo Grand Nile, Cairo Marriott Hotel,
## Sheraton Cairo Hotel & Casino, Holiday Inn Cairo Maadi, Hilton Cairo Zamalek Residences,
## Novotel Cairo El Borg, Nile Ritz-Carlton)

Not yet researched for images this pass — these hotels are still DRAFT (except Nile Ritz-Carlton,
which is PUBLISHED but has no images or image research done yet either). Deepen in a follow-up pass
using the same method (official brand site → room/rooms-overview page → extract real image URLs),
not Wikimedia Commons.
