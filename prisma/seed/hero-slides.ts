import { PrismaClient } from "@prisma/client";

/**
 * Idempotent: seeds exactly one HeroSlide carrying the same copy the static Hero.tsx component
 * has always hard-coded as its defaults (see src/components/home/Hero.tsx's DEFAULT_* constants) —
 * so flipping the homepage over to the new slider changes nothing a visitor sees on day one. No
 * media is attached: there is no authorized photo to attach that isn't already the existing
 * `images.hero` static asset, which the frontend falls back to for any slide with no uploaded
 * media, so nothing is invented here. Matched by a fixed, well-known id (not a title match, which
 * an admin editing the title would otherwise cause this to insert a duplicate on every run).
 */
const DEFAULT_SLIDE_ID = "20000000-0000-4000-8000-000000000001";

export async function seedDefaultHeroSlide(prisma: PrismaClient): Promise<"created" | "skipped"> {
  const existing = await prisma.heroSlide.findUnique({ where: { id: DEFAULT_SLIDE_ID } });
  if (existing) return "skipped";
  await prisma.heroSlide.create({
    data: {
      id: DEFAULT_SLIDE_ID,
      mediaType: "IMAGE",
      badgeEn: "The land of the Pharaohs, planned your way",
      badgeAr: "أرض الفراعنة، مخططة على طريقتك",
      titleEn: "Discover Egypt Your Way",
      titleAr: "اكتشف مصر بطريقتك",
      descriptionEn: "Hotels, unforgettable experiences, private transfers and car rentals — all in one place.",
      descriptionAr: "فنادق وتجارب لا تُنسى ونقل خاص وتأجير سيارات — كل ذلك في مكان واحد.",
      ctaTextEn: "Explore Egypt",
      ctaTextAr: "استكشف مصر",
      ctaUrl: "#booking-search",
      overlayOpacity: 0.5,
      objectPosition: "center center",
      durationMs: 6000,
      sortOrder: 0,
      isActive: true,
    },
  });
  return "created";
}
