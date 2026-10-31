import { randomUUID } from "crypto";
import { createTestApp, TestApp } from "../support/app";
import { loadCatalogue } from "../catalogue/support";
import { ADMIN, api, asAdmin, catalogueIds, createAdmin, createUser, expectProblem, hotelQuoteBody, PREFIX, signIn } from "./support";

const QUOTES = `${PREFIX}/quotes`;
const BOOKINGS = `${PREFIX}/bookings`;

describe("Admin Customers (integration)", () => {
  let t: TestApp;
  let ids: Awaited<ReturnType<typeof catalogueIds>>;
  let adminToken: string;

  beforeAll(async () => {
    t = await createTestApp();
    await loadCatalogue(t.prisma);
    ids = await catalogueIds(t.prisma);
    adminToken = await signIn(t, await createAdmin(t, "customers-admin"));
  });

  afterAll(async () => {
    await t.close();
  });

  const a = () => asAdmin(t, adminToken);

  let customerId: string;
  let customerEmail: string;

  it("sets up a customer with one real booking", async () => {
    const user = await createUser(t.prisma, "cust-list");
    customerEmail = user.email;
    const token = await signIn(t, user);
    customerId = (await t.prisma.user.findUniqueOrThrow({ where: { email: user.email } })).id;

    const quote = await api(t)
      .post(QUOTES)
      .set("Authorization", `Bearer ${token}`)
      .send(hotelQuoteBody(ids.flexPyramidRate.id))
      .expect(201);
    await api(t)
      .post(BOOKINGS)
      .set("Authorization", `Bearer ${token}`)
      .set("Idempotency-Key", randomUUID())
      .send({ quoteId: quote.body.id, customer: { firstName: "Cust", lastName: "Omer", email: user.email, phone: "+201111111111", countryCode: "EG" } })
      .expect(201);
  });

  it("lists customers, including the new one", async () => {
    const res = await a().get(`${ADMIN}/customers?pageSize=50`).expect(200);
    expect(res.body.items.find((c: { id: string }) => c.id === customerId)).toBeDefined();
  });

  it("searches customers by email", async () => {
    const res = await a().get(`${ADMIN}/customers?search=${encodeURIComponent(customerEmail)}`).expect(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].id).toBe(customerId);
  });

  it("returns a customer's profile with their booking history", async () => {
    const res = await a().get(`${ADMIN}/customers/${customerId}`).expect(200);
    expect(res.body).toMatchObject({ id: customerId, email: customerEmail });
    expect(res.body.bookings.length).toBeGreaterThanOrEqual(1);
    expect(res.body.bookings[0]).toHaveProperty("reference");
  });

  it("never exposes the password hash", async () => {
    const res = await a().get(`${ADMIN}/customers/${customerId}`).expect(200);
    expect(res.body.passwordHash).toBeUndefined();
  });

  it("returns 404 for a non-customer (e.g. the admin's own id) or unknown id", async () => {
    const adminUser = await t.prisma.user.findFirstOrThrow({ where: { role: "ADMIN" } });
    expectProblem(await a().get(`${ADMIN}/customers/${adminUser.id}`), 404, "NOT_FOUND");
    expectProblem(await a().get(`${ADMIN}/customers/00000000-0000-0000-0000-000000000000`), 404, "NOT_FOUND");
  });

  it("rejects an unauthenticated request", async () => {
    expectProblem(await api(t).get(`${ADMIN}/customers`), 401, "UNAUTHENTICATED");
  });
});
