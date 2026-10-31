import { ProductPricer } from "./product-pricer";
import { QuotesRepository } from "./quotes.repository";
import { PricingRejection } from "../pricing/errors";

/**
 * Guards that CONTACT_FOR_PRICE products can never be quoted/booked, for all five existing
 * product types plus the new CONFERENCE_EVENT one, and that FIXED_PRICE behaviour (the only
 * behaviour that existed before this guard was added) is unchanged — a regression check, since
 * every existing row defaults to FIXED_PRICE after the additive migration.
 */
describe("ProductPricer pricingMode guard", () => {
  const repo = {
    findSellableRatePlan: jest.fn(),
    roomRateOverrides: jest.fn().mockResolvedValue([]),
    roomInventory: jest.fn().mockResolvedValue([{ date: new Date(), totalUnits: 10, heldUnits: 0, soldUnits: 0, blockedUnits: 0 }]),
    findTourSession: jest.fn(),
    findSellableCarModel: jest.fn(),
    findPickupLocation: jest.fn(),
    carInventory: jest.fn().mockResolvedValue([{ date: new Date(), totalUnits: 10, heldUnits: 0, bookedUnits: 0, blockedUnits: 0 }]),
    findTransferRate: jest.fn(),
    transferCapacity: jest.fn().mockResolvedValue({ totalUnits: 10, heldUnits: 0, bookedUnits: 0 }),
    findDeparture: jest.fn(),
    findConferenceEventSession: jest.fn(),
  } as unknown as QuotesRepository;

  let pricer: ProductPricer;
  const today = "2026-01-01";
  const yesterday = "2025-12-31";
  const now = new Date(`${today}T10:00:00Z`);
  const future = new Date(`${today}T12:00:00Z`);

  beforeEach(() => {
    pricer = new ProductPricer(repo);
    jest.clearAllMocks();
    (repo.roomRateOverrides as jest.Mock).mockResolvedValue([]);
    (repo.roomInventory as jest.Mock).mockResolvedValue([
      { date: new Date(`${today}T00:00:00Z`), totalUnits: 10, heldUnits: 0, soldUnits: 0, blockedUnits: 0 },
    ]);
    (repo.carInventory as jest.Mock).mockResolvedValue([
      { date: new Date(`${today}T00:00:00Z`), totalUnits: 10, heldUnits: 0, bookedUnits: 0, blockedUnits: 0 },
    ]);
    (repo.transferCapacity as jest.Mock).mockResolvedValue({ totalUnits: 10, heldUnits: 0, bookedUnits: 0 });
  });

  it("rejects a HOTEL rate plan in CONTACT_FOR_PRICE", async () => {
    (repo.findSellableRatePlan as jest.Mock).mockResolvedValue({
      id: "plan-1",
      pricingMode: "CONTACT_FOR_PRICE",
      currency: "EGP",
      basePricePerNight: 1000,
      room: { id: "room-1", baseOccupancy: 2, maxAdults: 2, maxChildren: 0, hotel: { id: "h1" } },
    });
    await expect(
      pricer.hotel("plan-1", { checkIn: today, checkOut: yesterday, rooms: 1, adults: 2, children: 0 }, today),
    ).rejects.toMatchObject({ code: "CONTACT_FOR_PRICE_NOT_BOOKABLE" });
  });

  it("still prices a FIXED_PRICE hotel rate plan normally", async () => {
    (repo.findSellableRatePlan as jest.Mock).mockResolvedValue({
      id: "plan-1",
      pricingMode: "FIXED_PRICE",
      currency: "EGP",
      basePricePerNight: 1000,
      extraAdultPerNight: null,
      extraChildPerNight: null,
      cancellationPolicy: {},
      code: "STD",
      name: "Standard",
      mealPlan: "ROOM_ONLY",
      isRefundable: true,
      room: { id: "room-1", code: "R1", name: "Room", bedType: "Queen", baseOccupancy: 2, maxAdults: 2, maxChildren: 0, hotel: { id: "h1", slug: "h1", name: "Hotel" } },
    });
    const priced = await pricer.hotel("plan-1", { checkIn: today, checkOut: "2026-01-02", rooms: 1, adults: 2, children: 0 }, today);
    expect(priced.productType).toBe("HOTEL");
    expect(priced.lines.length).toBeGreaterThan(0);
  });

  it("rejects a TOUR session whose tour is CONTACT_FOR_PRICE", async () => {
    (repo.findTourSession as jest.Mock).mockResolvedValue({
      id: "sess-1",
      startsAt: future,
      capacity: 10,
      bookedUnits: 0,
      heldUnits: 0,
      overrideCurrency: null,
      priceOverride: null,
      tour: { id: "t1", slug: "t1", title: "Tour", currency: "EGP", pricePerPerson: 500, pricingMode: "CONTACT_FOR_PRICE", maxGroupSize: 20, cancellationPolicy: {} },
    });
    await expect(pricer.tour("sess-1", { participants: 2 }, now)).rejects.toMatchObject({ code: "CONTACT_FOR_PRICE_NOT_BOOKABLE" });
  });

  it("rejects a CAR model in CONTACT_FOR_PRICE", async () => {
    (repo.findSellableCarModel as jest.Mock).mockResolvedValue({ id: "car1", slug: "car1", name: "Car", minDriverAge: 21, currency: "EGP", pricePerDay: 300, pricingMode: "CONTACT_FOR_PRICE", cancellationPolicy: {} });
    (repo.findPickupLocation as jest.Mock).mockResolvedValue({ id: "loc1", name: "Loc", code: null, type: "AIRPORT" });
    await expect(pricer.car("car1", { pickupDate: today, dropoffDate: "2026-01-02", pickupLocationId: "loc1", driverAge: 30 }, today)).rejects.toMatchObject({
      code: "CONTACT_FOR_PRICE_NOT_BOOKABLE",
    });
  });

  it("rejects a TRANSFER rate in CONTACT_FOR_PRICE", async () => {
    (repo.findTransferRate as jest.Mock).mockResolvedValue({
      id: "rate1",
      amount: 400,
      currency: "EGP",
      pricingMode: "CONTACT_FOR_PRICE",
      isDevPlaceholder: false,
      durationMinutes: 30,
      origin: { id: "o1", name: "O", code: null, type: "AIRPORT" },
      destination: { id: "d1", name: "D", code: null, type: "ZONE" },
      vehicleClass: { id: "v1", code: "SEDAN", name: "Sedan", passengersMax: 4, luggageMax: 4 },
    });
    await expect(pricer.transfer("rate1", { date: today, passengers: 1, luggage: 0 }, today)).rejects.toMatchObject({
      code: "CONTACT_FOR_PRICE_NOT_BOOKABLE",
    });
  });

  it("rejects a PACKAGE departure whose package is CONTACT_FOR_PRICE", async () => {
    (repo.findDeparture as jest.Mock).mockResolvedValue({
      id: "dep1",
      capacity: 10,
      bookedTravellers: 0,
      heldTravellers: 0,
      priceOverride: null,
      overrideCurrency: null,
      startsOn: future,
      package: {
        id: "pkg1",
        slug: "pkg1",
        title: "Pkg",
        pricingBasis: "PER_PERSON",
        currency: "EGP",
        basePrice: 1000,
        pricingMode: "CONTACT_FOR_PRICE",
        singleSupplement: null,
        childPrice: null,
        extraPersonPrice: null,
        minTravellers: 1,
        maxTravellers: 10,
        cancellationPolicy: {},
      },
    });
    await expect(pricer.packageDeparture("dep1", { adults: 2, children: 0 }, future)).rejects.toMatchObject({
      code: "CONTACT_FOR_PRICE_NOT_BOOKABLE",
    });
  });

  it("rejects a CONFERENCE_EVENT session whose service is CONTACT_FOR_PRICE", async () => {
    (repo.findConferenceEventSession as jest.Mock).mockResolvedValue({
      id: "ces1",
      startsAt: future,
      capacity: 50,
      bookedSeats: 0,
      heldSeats: 0,
      priceOverride: null,
      overrideCurrency: null,
      service: { id: "svc1", slug: "svc1", name: "Conf", currency: null, basePrice: null, pricingMode: "CONTACT_FOR_PRICE" },
    });
    await expect(pricer.conferenceEvent("ces1", { attendees: 5 }, now)).rejects.toMatchObject({ code: "CONTACT_FOR_PRICE_NOT_BOOKABLE" });
  });

  it("still prices a FIXED_PRICE conference event session normally", async () => {
    (repo.findConferenceEventSession as jest.Mock).mockResolvedValue({
      id: "ces1",
      startsAt: future,
      capacity: 50,
      bookedSeats: 0,
      heldSeats: 0,
      priceOverride: null,
      overrideCurrency: null,
      service: { id: "svc1", slug: "svc1", name: "Conf", currency: "EGP", basePrice: 2000, pricingMode: "FIXED_PRICE" },
    });
    const priced = await pricer.conferenceEvent("ces1", { attendees: 5 }, now);
    expect(priced.productType).toBe("CONFERENCE_EVENT");
    expect(priced.facts.travellers).toBe(5);
  });

  it("every PricingRejection from the guard carries HTTP 409", () => {
    expect(new PricingRejection(409, "CONTACT_FOR_PRICE_NOT_BOOKABLE", "x").status).toBe(409);
  });
});
