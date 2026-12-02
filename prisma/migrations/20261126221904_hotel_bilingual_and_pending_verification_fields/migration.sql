-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "amenitiesAr" TEXT[],
ADD COLUMN     "descriptionAr" TEXT,
ADD COLUMN     "district" VARCHAR(80),
ADD COLUMN     "governorate" VARCHAR(80),
ADD COLUMN     "internalContact" JSONB,
ADD COLUMN     "nameAr" VARCHAR(160),
ADD COLUMN     "websiteUrl" VARCHAR(255);

-- AlterTable
ALTER TABLE "RatePlan" ALTER COLUMN "basePricePerNight" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "description" TEXT,
ADD COLUMN     "descriptionAr" TEXT,
ADD COLUMN     "featuresAr" TEXT[],
ADD COLUMN     "hasBalcony" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "nameAr" VARCHAR(120),
ADD COLUMN     "occupancyNotes" TEXT,
ADD COLUMN     "occupancyNotesAr" TEXT,
ADD COLUMN     "view" VARCHAR(60),
ADD COLUMN     "viewAr" VARCHAR(60),
ALTER COLUMN "bedType" DROP NOT NULL,
ALTER COLUMN "baseOccupancy" DROP NOT NULL,
ALTER COLUMN "maxAdults" DROP NOT NULL,
ALTER COLUMN "maxChildren" DROP NOT NULL,
ALTER COLUMN "maxChildren" DROP DEFAULT;
