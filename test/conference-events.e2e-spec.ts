import { randomUUID } from "crypto";
import { createTestApp, TestApp } from "./support/app";
import { api, expectProblem, PREFIX } from "./catalogue/support";
import { signIn } from "./quotes/support";
import { bookingBody, createQuote, customer, newIdempotencyKey } from "./bookings/support";
import { createAdmin } from "./payments/support";

const PUBLIC = `${PREFIX}/conference-events`;
const ADMIN = `${PREFIX}/admin/conference-events`;
const BOOKINGS = `${PREFIX}/bookings`;
const QUOTES = `${PREFIX}/quotes`;

describe("Conference & Events (integration)", () => {
  let t: TestApp;
  let adminToken: string;

  beforeAll(async () => {
    t = await createTestApp();
    adminToken = await signIn(t, await createAdmin(t, "conf-admin"));
  });

  afterAll(async () => {
    await t.close();
  });

  const a = () => ({
    get: (p: string) => api(t).get(p).set("Authorization", `Bearer ${adminToken}`),
    post: (p: string) => api(t).post(p).set("Authorization", `Bearer ${adminToken}`),
    patch: (p: string) => api(t).patch(p).set("Authorization", `Bearer ${adminToken}`),
  });

  const slug = `test-conf-${randomUUID().slice(0, 8)}`;
  let serviceId: string;
  let sessionId: string;
  const startsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  it("creates a conference/event service as DRAFT", async () => {
    const res = await a()
      .post(ADMIN)
      .send({ slug, name: "AHF Partner Summit", description: "A corporate summit.", venue: "Cairo", pricingMode: "FIXED_PRICE", basePrice: 5000, currency: "EGP" });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("DRAFT");
    serviceId = res.body.id;
  });

  it("is not visible publicly while DRAFT", async () => {
    const res = await api(t).get(`${PUBLIC}/${slug}`);
    expectProblem(res, 404, "NOT_FOUND");
  });

  it("rejects FIXED_PRICE with no currency at the DTO layer", async () => {
    const res = await a()
      .post(ADMIN)
      .send({ slug: `${slug}-bad`, name: "Bad", description: "x", pricingMode: "FIXED_PRICE" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("VALIDATION_FAILED");
  });

  it("requires basePrice specifically when FIXED_PRICE (service-level check)", async () => {
    const res = await a()
      .post(ADMIN)
      .send({ slug: `${slug}-bad`, name: "Bad", description: "x", pricingMode: "FIXED_PRICE", currency: "EGP" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VALIDATION_FAILED");
  });

  it("allows CONTACT_FOR_PRICE with no price at all", async () => {
    const res = await a()
      .post(ADMIN)
      .send({ slug: `${slug}-cfp`, name: "Contact Me", description: "x", pricingMode: "CONTACT_FOR_PRICE" });
    expect(res.status).toBe(201);
    expect(res.body.basePrice).toBeNull();
  });

  it("publishes the service", async () => {
    const res = await a().patch(`${ADMIN}/${serviceId}/status`).send({ status: "PUBLISHED" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("PUBLISHED");
  });

  it("is now visible in the public list and detail", async () => {
    const list = await api(t).get(`${PUBLIC}?pageSize=50`).expect(200);
    expect(list.body.items.map((i: { slug: string }) => i.slug)).toContain(slug);

    const detail = await api(t).get(`${PUBLIC}/${slug}`).expect(200);
    expect(detail.body).toMatchObject({ slug, name: "AHF Partner Summit", pricingMode: "FIXED_PRICE", startingPrice: { amount: "5000.00", currency: "EGP" } });
  });

  it("creates a session for the service", async () => {
    const res = await a().post(`${ADMIN}/${serviceId}/sessions`).send({ startsAt, capacity: 10 });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("OPEN");
    sessionId = res.body.id;
  });

  it("lists the session's remaining seats publicly", async () => {
    const from = new Date(Date.now() + 29 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const to = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const res = await api(t).get(`${PUBLIC}/${slug}/sessions?from=${from}&to=${to}`).expect(200);
    expect(res.body).toEqual([expect.objectContaining({ id: sessionId, remainingSeats: 10 })]);
  });

  it("quotes and books the session, holding seats", async () => {
    const quote = await createQuote(t, { productType: "CONFERENCE_EVENT", productId: sessionId, selection: { attendees: 4 } });
    // The base subtotal before any platform tax/fee/surcharge rules are layered on.
    const totals = quote.totals as unknown as { subtotal: string; total: string };
    expect(totals.subtotal).toBe("20000.00");

    const booking = await api(t)
      .post(BOOKINGS)
      .set("Idempotency-Key", newIdempotencyKey())
      .send(bookingBody(quote.id, { customer: customer() }))
      .expect(201);
    expect(booking.body.status).toBe("PENDING_PAYMENT");
    expect(booking.body.items[0]).toMatchObject({ productType: "CONFERENCE_EVENT", quantity: 4 });

    const session = await t.prisma.conferenceEventSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(session.heldSeats).toBe(4);
  });

  it("enforces capacity: a booking that would exceed remaining seats is refused", async () => {
    const quote = await api(t)
      .post(QUOTES)
      .send({ productType: "CONFERENCE_EVENT", productId: sessionId, selection: { attendees: 10 } });
    // 4 of 10 seats are already held; 10 more would exceed capacity even though the session itself allows up to 10.
    expectProblem(quote, 409, "NOT_AVAILABLE");
  });

  it("refuses to quote or book a CONTACT_FOR_PRICE service", async () => {
    const cfp = await a().get(ADMIN);
    const cfpService = (cfp.body.items as { id: string; slug: string }[]).find((i) => i.slug === `${slug}-cfp`)!;
    await a().patch(`${ADMIN}/${cfpService.id}/status`).send({ status: "PUBLISHED" }).expect(200);
    const session = await a().post(`${ADMIN}/${cfpService.id}/sessions`).send({ startsAt, capacity: 5 }).expect(201);

    const quote = await api(t)
      .post(QUOTES)
      .send({ productType: "CONFERENCE_EVENT", productId: session.body.id, selection: { attendees: 1 } });
    expectProblem(quote, 409, "CONTACT_FOR_PRICE_NOT_BOOKABLE");
  });

  it("rejects a duplicate slug", async () => {
    const res = await a().post(ADMIN).send({ slug, name: "Dup", description: "x", pricingMode: "CONTACT_FOR_PRICE" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("SLUG_TAKEN");
  });

  it("refuses to delete a service with active bookings", async () => {
    const res = await api(t).delete(`${ADMIN}/${serviceId}`).set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("CONFERENCE_EVENT_HAS_ACTIVE_BOOKINGS");
  });
});
