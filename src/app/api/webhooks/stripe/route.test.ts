import { beforeEach, expect, test, vi } from "vitest";

type Row = Record<string, unknown>;
const db = vi.hoisted(() => ({ users: [] as Row[], payments: [] as Row[], failUserUpdate: false }));
const event = vi.hoisted(() => ({ current: {} as unknown }));

/** Supabase in memoria: solo le operazioni usate dal webhook. */
vi.mock("@/lib/supabase/client", () => ({
  supabase: {
    from(table: "users" | "payments") {
      let op = "select";
      let values: Row = {};
      let single = false;
      const filters: Array<[string, unknown]> = [];
      const run = () => {
        if (op === "insert") {
          const row = { id: `p${db.payments.length + 1}`, ...values };
          db[table].push(row);
          return { data: row, error: null };
        }
        const rows = db[table].filter((r) => filters.every(([k, v]) => r[k] === v));
        if (op === "update") {
          if (table === "users" && db.failUserUpdate) return { data: null, error: new Error("db") };
          rows.forEach((r) => Object.assign(r, values));
        }
        if (op === "delete") db[table] = db[table].filter((r) => !rows.includes(r));
        return { data: single ? rows[0] : rows.map((r) => ({ ...r })), error: null };
      };
      const query: Record<string, unknown> = {};
      const chain = (fn: (...a: never[]) => void) => (...a: never[]) => (fn(...a), query);
      Object.assign(query, {
        select: chain(() => {}),
        limit: chain(() => {}),
        single: chain(() => { single = true; }),
        eq: chain((k: string, v: unknown) => { filters.push([k, v]); }),
        is: chain((k: string, v: unknown) => { filters.push([k, v]); }),
        insert: chain((v: Row) => { op = "insert"; values = v; }),
        update: chain((v: Row) => { op = "update"; values = v; }),
        delete: chain(() => { op = "delete"; }),
        then: (resolve: (v: unknown) => void) => resolve(run()),
      });
      return query;
    },
  },
}));
vi.mock("@/lib/stripe", async (original) => ({
  ...(await original<typeof import("@/lib/stripe")>()),
  STRIPE: { webhooks: { constructEvent: () => event.current } },
}));

import { POST } from "./route";

const send = (type: string, object: Row) => {
  event.current = { id: "evt", type, data: { object } };
  return POST(new Request("http://localhost/api/webhooks/stripe", { method: "POST", body: "{}" }));
};
const checkout = (plan: string, extra: Row = {}) => ({
  id: "cs_1", payment_status: "paid", customer: "cus_1", amount_total: 699, currency: "eur",
  metadata: { userId: "u1", plan, ...extra },
});

beforeEach(() => {
  db.users = [{ id: "u1", credits: 3, plan: null, stripe_customer_id: null }];
  db.payments = [];
  db.failUserUpdate = false;
});

test("l'abbonamento attiva il piano e accredita una volta sola", async () => {
  expect((await send("checkout.session.completed", checkout("pro", { interval: "month" }))).status).toBe(200);
  await send("checkout.session.completed", checkout("pro", { interval: "month" }));
  expect(db.users[0]).toMatchObject({ credits: 503, plan: "pro", stripe_customer_id: "cus_1" });
  expect(db.payments).toHaveLength(1);
});

test("l'annuale riceve i crediti di dodici mesi", async () => {
  await send("checkout.session.completed", checkout("starter", { interval: "year" }));
  expect(db.users[0].credits).toBe(3 + 50 * 12);
});

test("la ricarica non tocca piano e cliente dell'abbonamento", async () => {
  Object.assign(db.users[0], { plan: "pro", stripe_customer_id: "cus_1" });
  await send("checkout.session.completed", { ...checkout("credits10"), customer: null });
  expect(db.users[0]).toMatchObject({ credits: 13, plan: "pro", stripe_customer_id: "cus_1" });
});

test("il rinnovo accredita, la prima fattura no", async () => {
  const invoice = {
    id: "in_1", amount_paid: 499, currency: "eur",
    parent: { subscription_details: { metadata: { userId: "u1", plan: "starter", interval: "month" } } },
  };
  await send("invoice.paid", { ...invoice, billing_reason: "subscription_create" });
  expect(db.users[0].credits).toBe(3);
  await send("invoice.paid", { ...invoice, billing_reason: "subscription_cycle" });
  expect(db.users[0].credits).toBe(53);
});

test("se l'accredito fallisce Stripe riprova e l'acquisto non si perde", async () => {
  db.failUserUpdate = true;
  expect((await send("checkout.session.completed", checkout("pro"))).status).toBe(500);
  expect(db.payments).toHaveLength(0);
  db.failUserUpdate = false;
  expect((await send("checkout.session.completed", checkout("pro"))).status).toBe(200);
  expect(db.users[0].credits).toBe(503);
});

test("il rinnovo di un abbonamento senza metadata trova l'utente dal cliente Stripe", async () => {
  Object.assign(db.users[0], { plan: "starter", stripe_customer_id: "cus_1" });
  const invoice = { id: "in_2", customer: "cus_1", amount_paid: 499, currency: "eur", billing_reason: "subscription_cycle" };
  await send("invoice.paid", invoice);
  await send("invoice.paid", { ...invoice, id: "in_3", customer: "cus_sconosciuto" });
  expect(db.users[0].credits).toBe(53);
});
