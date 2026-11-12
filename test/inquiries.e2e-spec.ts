import { randomUUID } from "crypto";
import { createTestApp, TestApp } from "./support/app";
import { api, expectProblem, loadCatalogue, PREFIX } from "./catalogue/support";
import { catalogueIds, signIn } from "./quotes/support";
import { createAdmin } from "./payments/support";

const INQUIRIES = `${PREFIX}/inquiries`;
const ADMIN = `${PREFIX}/admin/inquiries`;

describe("Customer Inquiries (integration)", () => {
  let t: TestApp;
  let adminToken: string;
  let ids: Awaited<ReturnType<typeof catalogueIds>>;

  beforeAll(async () => {
    t = await createTestApp();
    await loadCatalogue(t.prisma);
    ids = await catalogueIds(t.prisma);
    adminToken = await signIn(t, await createAdmin(t, "inquiry-admin"));
  });

  afterAll(async () => {
    await t.close();
  });

  const a = () => ({
    get: (p: string) => api(t).get(p).set("Authorization", `Bearer ${adminToken}`),
    patch: (p: string) => api(t).patch(p).set("Authorization", `Bearer ${adminToken}`),
  });

  let inquiryId: string;

  it("accepts a public contact-form submission with no email", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({ name: "Jane Doe", phone: "+201234567890", message: "Please call me back.", locale: "en", source: "contact_form" })
      .expect(201);
    expect(res.body.id).toBeDefined();
    inquiryId = res.body.id;
  });

  it("resolves and stores the service name/slug server-side for a real, published product", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({
        name: "Ahmed",
        phone: "+201234567891",
        message: "Interested in renting this for a week.",
        productType: "CAR",
        productId: ids.corollaCar.id,
        details: { "Pick-up date": "2026-12-01", "Drop-off date": "2026-12-05", Extra: { nested: "ignored" } },
        locale: "ar",
        source: "product_detail",
      })
      .expect(201);

    const detail = await a().get(`${ADMIN}/${res.body.id as string}`).expect(200);
    expect(detail.body.serviceName).toBe(`${ids.corollaCar.brand} ${ids.corollaCar.name}`);
    expect(detail.body.serviceSlug).toBe(ids.corollaCar.slug);
    // Only plain string/number entries survive; a nested object is dropped, not stored verbatim.
    expect(detail.body.details).toEqual({ "Pick-up date": "2026-12-01", "Drop-off date": "2026-12-05" });
  });

  it("rejects a reference to a product that doesn't exist, with 404 not 500", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({ name: "Spam", phone: "+201234567892", message: "x", productType: "HOTEL", productId: randomUUID(), locale: "en", source: "product_detail" });
    expectProblem(res, 404, "NOT_FOUND");
  });

  it("rejects a reference to a real but unpublished (draft) product — a customer cannot forge a service link to something not public", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({ name: "Spam2", phone: "+201234567893", productType: "CAR", productId: ids.draftCar.id, locale: "en", source: "product_detail" });
    expectProblem(res, 404, "NOT_FOUND");
  });

  it("rejects productType given without productId, and vice versa", async () => {
    expectProblem(
      await api(t).post(INQUIRIES).send({ name: "Partial", phone: "+201234567894", productType: "CAR", locale: "en", source: "product_detail" }),
      422,
      "VALIDATION_FAILED",
    );
    expectProblem(
      await api(t).post(INQUIRIES).send({ name: "Partial", phone: "+201234567894", productId: ids.corollaCar.id, locale: "en", source: "product_detail" }),
      422,
      "VALIDATION_FAILED",
    );
  });

  it("rejects a submission missing the required phone with 422", async () => {
    const res = await api(t).post(INQUIRIES).send({ name: "No Phone", locale: "en", source: "contact_form" });
    expectProblem(res, 422, "VALIDATION_FAILED");
  });

  it("lists inquiries for admin/support staff, newest first", async () => {
    const res = await a().get(ADMIN).expect(200);
    // Exactly 2 of the submissions above succeed (contact-form + the resolved-service one); the
    // rest were deliberately rejected (404/422) and never created a row.
    expect(res.body.items.length).toBeGreaterThanOrEqual(2);
    expect(res.body.items[0].createdAt >= res.body.items[1].createdAt).toBe(true);
  });

  it("filters by status", async () => {
    const res = await a().get(`${ADMIN}?status=NEW`).expect(200);
    expect(res.body.items.every((i: { status: string }) => i.status === "NEW")).toBe(true);
  });

  it("returns a single inquiry's detail with an empty status history", async () => {
    const res = await a().get(`${ADMIN}/${inquiryId}`).expect(200);
    expect(res.body).toMatchObject({ id: inquiryId, name: "Jane Doe", status: "NEW", email: null });
    expect(res.body.statusHistory).toEqual([]);
  });

  it("returns 404 for an unknown inquiry", async () => {
    expectProblem(await a().get(`${ADMIN}/00000000-0000-0000-0000-000000000000`), 404, "NOT_FOUND");
  });

  it("updates status through CONTACTED and IN_PROGRESS, stamping respondedAt and building status history", async () => {
    const first = await a().patch(`${ADMIN}/${inquiryId}`).send({ status: "CONTACTED" }).expect(200);
    expect(first.body.status).toBe("CONTACTED");
    expect(first.body.respondedAt).not.toBeNull();

    const second = await a()
      .patch(`${ADMIN}/${inquiryId}`)
      .send({ status: "IN_PROGRESS", internalNotes: "Called back, following up tomorrow." })
      .expect(200);
    expect(second.body.status).toBe("IN_PROGRESS");
    expect(second.body.internalNotes).toBe("Called back, following up tomorrow.");

    const detail = await a().get(`${ADMIN}/${inquiryId}`).expect(200);
    expect(detail.body.statusHistory).toHaveLength(2);
    expect(detail.body.statusHistory.map((h: { status: string }) => h.status)).toEqual(["CONTACTED", "IN_PROGRESS"]);
  });

  it("rejects an unauthenticated admin request", async () => {
    expectProblem(await api(t).get(ADMIN), 401, "UNAUTHENTICATED");
  });
});
