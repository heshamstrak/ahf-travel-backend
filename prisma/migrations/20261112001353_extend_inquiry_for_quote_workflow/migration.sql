/*
  Warnings:

  - Made the column `phone` on table `Inquiry` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterEnum
ALTER TYPE "InquiryStatus" ADD VALUE 'CONTACTED';

-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "customerId" UUID,
ADD COLUMN     "details" JSONB,
ADD COLUMN     "serviceName" VARCHAR(200),
ADD COLUMN     "serviceSlug" VARCHAR(120),
ALTER COLUMN "email" DROP NOT NULL;

-- Backfill: phone is becoming required, but earlier rows (submitted before this field existed)
-- have none on file. There is no real value to recover, so this is a visible placeholder, not a
-- guess — admin can see at a glance that this inquiry predates the required-phone contract.
UPDATE "Inquiry" SET "phone" = '(not provided)' WHERE "phone" IS NULL;

ALTER TABLE "Inquiry" ALTER COLUMN "phone" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Inquiry_customerId_idx" ON "Inquiry"("customerId");

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
