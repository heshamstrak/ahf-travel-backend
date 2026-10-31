import { randomUUID } from "crypto";
import { createTestApp, TestApp } from "./support/app";
import { api, expectProblem, PREFIX } from "./catalogue/support";
import { signIn } from "./quotes/support";
import { createAdmin } from "./payments/support";

const INQUIRIES = `${PREFIX}/inquiries`;
const ADMIN = `${PREFIX}/admin/inquiries`;

describe("Customer Inquiries (integration)", () => {
  let t: TestApp;
  let adminToken: string;

  beforeAll(async () => {
    t = await createTestApp();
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

  it("accepts a public contact-form submission", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({ name: "Jane Doe", email: "jane@example.test", phone: "+201234567890", message: "Please call me back.", locale: "en", source: "contact_form" })
      .expect(201);
    expect(res.body.id).toBeDefined();
    inquiryId = res.body.id;
  });

  it("accepts a product-anchored request for quote", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({
        name: "Ahmed",
        email: "ahmed@example.test",
        message: "Interested in a corporate package.",
        productType: "CONFERENCE_EVENT",
        productId: "00000000-0000-0000-0000-000000000000",
        locale: "ar",
        source: "product_detail",
      })
      .expect(201);
    expect(res.body.id).toBeDefined();
  });

  it("never 500s even with a garbage (non-existent) productId", async () => {
    const res = await api(t)
      .post(INQUIRIES)
      .send({ name: "Spam", email: "spam@example.test", message: "x", productType: "HOTEL", productId: randomUUID(), locale: "en", source: "product_detail" });
    expect(res.status).toBe(201);
  });

  it("rejects a submission missing required fields with 422", async () => {
    const res = await api(t).post(INQUIRIES).send({ name: "No Email" });
    expectProblem(res, 422, "VALIDATION_FAILED");
  });

  it("lists inquiries for admin/support staff, newest first", async () => {
    const res = await a().get(ADMIN).expect(200);
    expect(res.body.items.length).toBeGreaterThanOrEqual(3);
    expect(res.body.items[0].createdAt >= res.body.items[1].createdAt).toBe(true);
  });

  it("filters by status", async () => {
    const res = await a().get(`${ADMIN}?status=NEW`).expect(200);
    expect(res.body.items.every((i: { status: string }) => i.status === "NEW")).toBe(true);
  });

  it("returns a single inquiry's detail", async () => {
    const res = await a().get(`${ADMIN}/${inquiryId}`).expect(200);
    expect(res.body).toMatchObject({ id: inquiryId, name: "Jane Doe", status: "NEW" });
  });

  it("returns 404 for an unknown inquiry", async () => {
    expectProblem(await a().get(`${ADMIN}/00000000-0000-0000-0000-000000000000`), 404, "NOT_FOUND");
  });

  it("updates status and internal notes, stamping respondedAt once no longer NEW", async () => {
    const res = await a().patch(`${ADMIN}/${inquiryId}`).send({ status: "IN_PROGRESS", internalNotes: "Called back, following up tomorrow." }).expect(200);
    expect(res.body.status).toBe("IN_PROGRESS");
    expect(res.body.internalNotes).toBe("Called back, following up tomorrow.");
    expect(res.body.respondedAt).not.toBeNull();
  });

  it("rejects an unauthenticated admin request", async () => {
    expectProblem(await api(t).get(ADMIN), 401, "UNAUTHENTICATED");
  });
});
