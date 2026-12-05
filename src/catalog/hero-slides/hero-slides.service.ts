import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { MediaReader, PublicImage } from "../common/media";

export interface PublicHeroSlide {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  badgeEn: string | null;
  badgeAr: string | null;
  titleEn: string;
  titleAr: string | null;
  descriptionEn: string | null;
  descriptionAr: string | null;
  ctaTextEn: string | null;
  ctaTextAr: string | null;
  ctaUrl: string | null;
  overlayOpacity: string;
  objectPosition: string;
  durationMs: number;
  desktopMedia: PublicImage | null;
  mobileMedia: PublicImage | null;
  posterMedia: PublicImage | null;
}

/**
 * The homepage hero carousel. Deliberately no pagination/filtering DTO — this is a single,
 * unparameterized "give me every active slide in order" read, so a repository layer would add
 * nothing a direct Prisma call in the service doesn't already say plainly.
 */
@Injectable()
export class HeroSlidesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaReader,
  ) {}

  async list(): Promise<PublicHeroSlide[]> {
    const rows = await this.prisma.heroSlide.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    const ids = rows.map((r) => r.id);
    const [desktop, mobile, poster] = await Promise.all([
      this.media.coversByOwner("HERO_SLIDE_DESKTOP", ids),
      this.media.coversByOwner("HERO_SLIDE_MOBILE", ids),
      this.media.coversByOwner("HERO_SLIDE_POSTER", ids),
    ]);
    return rows.map((r) => ({
      id: r.id,
      mediaType: r.mediaType,
      badgeEn: r.badgeEn,
      badgeAr: r.badgeAr,
      titleEn: r.titleEn,
      titleAr: r.titleAr,
      descriptionEn: r.descriptionEn,
      descriptionAr: r.descriptionAr,
      ctaTextEn: r.ctaTextEn,
      ctaTextAr: r.ctaTextAr,
      ctaUrl: r.ctaUrl,
      overlayOpacity: r.overlayOpacity.toString(),
      objectPosition: r.objectPosition,
      durationMs: r.durationMs,
      desktopMedia: desktop.get(r.id) ?? null,
      mobileMedia: mobile.get(r.id) ?? null,
      posterMedia: poster.get(r.id) ?? null,
    }));
  }
}
