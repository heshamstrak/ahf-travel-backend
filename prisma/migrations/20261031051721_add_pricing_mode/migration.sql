-- CreateEnum
CREATE TYPE "PricingMode" AS ENUM ('FIXED_PRICE', 'CONTACT_FOR_PRICE');

-- AlterEnum
ALTER TYPE "ProductType" ADD VALUE 'CONFERENCE_EVENT';

-- AlterTable
ALTER TABLE "CarModel" ADD COLUMN     "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE';

-- AlterTable
ALTER TABLE "Package" ADD COLUMN     "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE';

-- AlterTable
ALTER TABLE "RatePlan" ADD COLUMN     "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE';

-- AlterTable
ALTER TABLE "Tour" ADD COLUMN     "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE';

-- AlterTable
ALTER TABLE "TransferRate" ADD COLUMN     "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE';
