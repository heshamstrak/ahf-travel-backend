import { createTestApp, TestApp } from "../support/app";
import { api, expectProblem, loadCatalogue, PREFIX } from "./support";
import { catalogueIds, restoreAfter } from "../quotes/support";

/**
 * Hotel pricing is per rate plan (RatePlan.pricingMode), not per hotel — this covers that a
 * CONTACT_FOR_PRICE rate plan never leaks a price through the room list, the hotel's own
 * "from price", or the search listing/filter, and that it's rejected at quote time exactly like
 * every other CONTACT_FOR_PRICE product.
 */
describe("Hotel pricing mode (integration)", () => {
  let t: TestApp;
  let ids: Awaited<ReturnType<typeof catalogueIds>>;
  let hotelId: string;

  beforeAll(async () => {
    t = await createTestApp();
    await loadCatalogue(t.prisma);
    ids = await catalogueIds(t.prisma);
    const room = await t.prisma.room.findUniqueOrThrow({ where: { id: ids.nonRefundableTwinRate.roomId } });
    hotelId = room.hotelId;
  });

  afterAll(async () => {
    await t.close();
  });

  it("hides the price of a CONTACT_FOR_PRICE rate plan in the room list, and excludes it from the hotel's own from-price", async () => {
    // nonRefundableTwinRate (5200) is cheaper than flexPyramidRate (6800) on this hotel — hiding
    // it must raise the hotel's displayed "from price" to the next real one, not just drop to 0
    // or leak the hidden 5200 through some other path.
    await restoreAfter(
      () => t.prisma.ratePlan.update({ where: { id: ids.nonRefundableTwinRate.id }, data: { pricingMode: "CONTACT_FOR_PRICE" } }).then(() => undefined),
      () => t.prisma.ratePlan.update({ where: { id: ids.nonRefundableTwinRate.id }, data: { pricingMode: "FIXED_PRICE" } }).then(() => undefined),
      async () => {
        const rooms = await api(t).get(`${PREFIX}/hotels/${hotelId}/rooms`).expect(200);
        const flat = rooms.body.flatMap((r: { ratePlans: { id: string; pricingMode: string; basePricePerNight: string | null }[] }) => r.ratePlans);
        const hidden = flat.find((r: { id: string }) => r.id === ids.nonRefundableTwinRate.id);
        expect(hidden).toMatchObject({ pricingMode: "CONTACT_FOR_PRICE", basePricePerNight: null });
        const stillVisible = flat.find((r: { id: string }) => r.id === ids.flexPyramidRate.id);
        expect(stillVisible).toMatchObject({ pricingMode: "FIXED_PRICE", basePricePerNight: "6800.00" });

        const detail = await api(t).get(`${PREFIX}/hotels/${hotelId}`).expect(200);
        expect(detail.body.fromPricePerNight).toMatchObject({ amount: "6800.00" });

        const search = await api(t).get(`${PREFIX}/hotels?pageSize=50`).expect(200);
        const row = search.body.items.find((h: { id: string }) => h.id === hotelId);
        expect(row.fromPricePerNight).toMatchObject({ amount: "6800.00" });

        // The hidden 5200 rate must never leak into a maxPrice filter: a cap between the hidden
        // and the next real price must exclude the hotel entirely, not admit it on the hidden one.
        const filtered = await api(t).get(`${PREFIX}/hotels?maxPrice=6000&pageSize=50`).expect(200);
        expect(filtered.body.items.map((h: { id: string }) => h.id)).not.toContain(hotelId);
      },
    );
  });

  it("rejects a quote for a CONTACT_FOR_PRICE rate plan exactly like any other product", async () => {
    await restoreAfter(
      () => t.prisma.ratePlan.update({ where: { id: ids.nonRefundableTwinRate.id }, data: { pricingMode: "CONTACT_FOR_PRICE" } }).then(() => undefined),
      () => t.prisma.ratePlan.update({ where: { id: ids.nonRefundableTwinRate.id }, data: { pricingMode: "FIXED_PRICE" } }).then(() => undefined),
      async () => {
        const res = await api(t)
          .post(`${PREFIX}/quotes`)
          .send({
            productType: "HOTEL",
            productId: ids.nonRefundableTwinRate.id,
            selection: { checkIn: "2026-12-20", checkOut: "2026-12-22", rooms: 1, adults: 2, children: 0 },
          });
        expectProblem(res, 409, "CONTACT_FOR_PRICE_NOT_BOOKABLE");
      },
    );
  });

  it("a hotel whose every rate plan is CONTACT_FOR_PRICE shows no price at all, anywhere", async () => {
    await restoreAfter(
      () =>
        t.prisma.ratePlan
          .updateMany({ where: { id: { in: [ids.flexPyramidRate.id, ids.nonRefundableTwinRate.id] } }, data: { pricingMode: "CONTACT_FOR_PRICE" } })
          .then(() => undefined),
      () =>
        t.prisma.ratePlan
          .updateMany({ where: { id: { in: [ids.flexPyramidRate.id, ids.nonRefundableTwinRate.id] } }, data: { pricingMode: "FIXED_PRICE" } })
          .then(() => undefined),
      async () => {
        const detail = await api(t).get(`${PREFIX}/hotels/${hotelId}`).expect(200);
        expect(detail.body.fromPricePerNight).toBeNull();

        const search = await api(t).get(`${PREFIX}/hotels?pageSize=50`).expect(200);
        const row = search.body.items.find((h: { id: string }) => h.id === hotelId);
        expect(row.fromPricePerNight).toBeNull();
      },
    );
  });
});
