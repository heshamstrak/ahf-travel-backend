-- AlterTable
ALTER TABLE "BookingItem" ADD COLUMN     "conferenceEventSessionId" UUID;

-- CreateTable
CREATE TABLE "ConferenceEventService" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "venue" VARCHAR(200),
    "organizerName" VARCHAR(200),
    "pricingMode" "PricingMode" NOT NULL DEFAULT 'FIXED_PRICE',
    "basePrice" DECIMAL(12,2),
    "currency" CHAR(3),
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" UUID,
    "updatedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ConferenceEventService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConferenceEventSession" (
    "id" UUID NOT NULL,
    "serviceId" UUID NOT NULL,
    "startsAt" TIMESTAMPTZ(6) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "heldSeats" INTEGER NOT NULL DEFAULT 0,
    "bookedSeats" INTEGER NOT NULL DEFAULT 0,
    "priceOverride" DECIMAL(12,2),
    "overrideCurrency" CHAR(3),
    "status" "SessionStatus" NOT NULL DEFAULT 'OPEN',
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ConferenceEventSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConferenceEventService_slug_key" ON "ConferenceEventService"("slug");

-- CreateIndex
CREATE INDEX "ConferenceEventService_status_idx" ON "ConferenceEventService"("status");

-- CreateIndex
CREATE INDEX "ConferenceEventSession_serviceId_status_startsAt_idx" ON "ConferenceEventSession"("serviceId", "status", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "ConferenceEventSession_serviceId_startsAt_key" ON "ConferenceEventSession"("serviceId", "startsAt");

-- CreateIndex
CREATE INDEX "BookingItem_conferenceEventSessionId_status_idx" ON "BookingItem"("conferenceEventSessionId", "status");

-- AddForeignKey
ALTER TABLE "ConferenceEventSession" ADD CONSTRAINT "ConferenceEventSession_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "ConferenceEventService"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingItem" ADD CONSTRAINT "BookingItem_conferenceEventSessionId_fkey" FOREIGN KEY ("conferenceEventSessionId") REFERENCES "ConferenceEventSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CheckConstraint: same invariant shape as TourSession (see 20261006202716), additive — no
-- existing constraint on any other table is touched.
ALTER TABLE "ConferenceEventSession"
  ADD CONSTRAINT "ConferenceEventSession_counters_nonneg" CHECK ("capacity" >= 0 AND "heldSeats" >= 0 AND "bookedSeats" >= 0),
  ADD CONSTRAINT "ConferenceEventSession_capacity" CHECK ("bookedSeats" + "heldSeats" <= "capacity");

-- CheckConstraint: BookingItem_product_keys (see 20261006202716) was exhaustive over the 5
-- original product types with an ELSE FALSE branch, so it must be redefined here to add the
-- CONFERENCE_EVENT case and to assert conferenceEventSessionId IS NULL for every other case.
ALTER TABLE "BookingItem" DROP CONSTRAINT "BookingItem_product_keys";

ALTER TABLE "BookingItem" ADD CONSTRAINT "BookingItem_product_keys" CHECK (
  CASE "productType"
    WHEN 'HOTEL' THEN "hotelId" IS NOT NULL AND "roomId" IS NOT NULL AND "ratePlanId" IS NOT NULL
      AND "tourId" IS NULL AND "tourSessionId" IS NULL AND "carModelId" IS NULL AND "pickupLocationId" IS NULL
      AND "transferRateId" IS NULL AND "packageDepartureId" IS NULL AND "conferenceEventSessionId" IS NULL
    WHEN 'TOUR' THEN "tourId" IS NOT NULL AND "tourSessionId" IS NOT NULL
      AND "hotelId" IS NULL AND "roomId" IS NULL AND "ratePlanId" IS NULL AND "carModelId" IS NULL
      AND "pickupLocationId" IS NULL AND "transferRateId" IS NULL AND "packageDepartureId" IS NULL AND "conferenceEventSessionId" IS NULL
    WHEN 'CAR' THEN "carModelId" IS NOT NULL AND "pickupLocationId" IS NOT NULL
      AND "hotelId" IS NULL AND "roomId" IS NULL AND "ratePlanId" IS NULL AND "tourId" IS NULL
      AND "tourSessionId" IS NULL AND "transferRateId" IS NULL AND "packageDepartureId" IS NULL AND "conferenceEventSessionId" IS NULL
    WHEN 'TRANSFER' THEN "transferRateId" IS NOT NULL
      AND "hotelId" IS NULL AND "roomId" IS NULL AND "ratePlanId" IS NULL AND "tourId" IS NULL
      AND "tourSessionId" IS NULL AND "carModelId" IS NULL AND "pickupLocationId" IS NULL
      AND "packageDepartureId" IS NULL AND "conferenceEventSessionId" IS NULL
    WHEN 'PACKAGE' THEN "packageDepartureId" IS NOT NULL
      AND "hotelId" IS NULL AND "roomId" IS NULL AND "ratePlanId" IS NULL AND "tourId" IS NULL
      AND "tourSessionId" IS NULL AND "carModelId" IS NULL AND "pickupLocationId" IS NULL
      AND "transferRateId" IS NULL AND "conferenceEventSessionId" IS NULL
    WHEN 'CONFERENCE_EVENT' THEN "conferenceEventSessionId" IS NOT NULL
      AND "hotelId" IS NULL AND "roomId" IS NULL AND "ratePlanId" IS NULL AND "tourId" IS NULL
      AND "tourSessionId" IS NULL AND "carModelId" IS NULL AND "pickupLocationId" IS NULL
      AND "transferRateId" IS NULL AND "packageDepartureId" IS NULL
    ELSE FALSE
  END
);
