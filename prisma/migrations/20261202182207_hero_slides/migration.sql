-- CreateEnum
CREATE TYPE "HeroSlideMediaType" AS ENUM ('IMAGE', 'VIDEO');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "MediaOwnerType" ADD VALUE 'HERO_SLIDE_DESKTOP';
ALTER TYPE "MediaOwnerType" ADD VALUE 'HERO_SLIDE_MOBILE';
ALTER TYPE "MediaOwnerType" ADD VALUE 'HERO_SLIDE_POSTER';

-- CreateTable
CREATE TABLE "HeroSlide" (
    "id" UUID NOT NULL,
    "mediaType" "HeroSlideMediaType" NOT NULL DEFAULT 'IMAGE',
    "badgeEn" VARCHAR(120),
    "badgeAr" VARCHAR(120),
    "titleEn" VARCHAR(200) NOT NULL,
    "titleAr" VARCHAR(200),
    "descriptionEn" TEXT,
    "descriptionAr" TEXT,
    "ctaTextEn" VARCHAR(60),
    "ctaTextAr" VARCHAR(60),
    "ctaUrl" VARCHAR(512),
    "overlayOpacity" DECIMAL(3,2) NOT NULL DEFAULT 0.45,
    "objectPosition" VARCHAR(40) NOT NULL DEFAULT 'center center',
    "durationMs" INTEGER NOT NULL DEFAULT 6000,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdById" UUID,
    "updatedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "HeroSlide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HeroSlide_isActive_sortOrder_idx" ON "HeroSlide"("isActive", "sortOrder");

-- Catalogue and pricing sanity (same convention as the other CHECK constraints in this schema).
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_overlay_opacity_range" CHECK ("overlayOpacity" >= 0 AND "overlayOpacity" <= 1);
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_duration_positive" CHECK ("durationMs" > 0);
