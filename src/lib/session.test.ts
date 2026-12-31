import { NextRequest } from "next/server";
import { afterEach, expect, test, vi } from "vitest";
import { signUserToken, verifyUserToken } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";
import { isCurrentPeriod } from "@/lib/usage";
import { proxy } from "@/proxy";

afterEach(() => vi.useRealTimers());

const visit = (token: string) =>
  proxy(new NextRequest("http://localhost/dashboard", { headers: { cookie: `user=${encodeURIComponent(token)}` } }));

test("chi ha un nome accentato entra in dashboard", async () => {
  const token = signUserToken({ id: "1", name: "Nicolò D'Àngelo 李" });
  expect(verifyUserToken(token)?.name).toBe("Nicolò D'Àngelo 李");
  expect((await visit(token)).status).toBe(200);
});

test("token manomessi o scaduti non passano", async () => {
  const token = signUserToken({ id: "1" });
  const [, signature] = token.split(".");
  const forged = `${Buffer.from(JSON.stringify({ id: "2", exp: 9e9 })).toString("base64")}.${signature}`;
  expect(verifyUserToken(forged)).toBeNull();
  expect((await visit(forged)).status).toBe(307);

  vi.useFakeTimers({ now: Date.now() + 8 * 24 * 3600 * 1000 });
  expect(verifyUserToken(token)).toBeNull();
  expect((await visit(token)).status).toBe(307);
});

test("dopo il login si resta sul sito", () => {
  expect(safeNext("/en#pricing")).toBe("/en#pricing");
  for (const bad of [null, "", "//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com"]) {
    expect(safeNext(bad)).toBe("/dashboard");
  }
});

test("i limiti ripartono ogni mese e ogni giorno", () => {
  const now = new Date("2027-01-01T08:00:00Z");
  expect(isCurrentPeriod("2027-01-01T00:00:00Z", "monthly", now)).toBe(true);
  expect(isCurrentPeriod("2026-12-31T23:59:00Z", "monthly", now)).toBe(false);
  expect(isCurrentPeriod("2026-12-31T23:59:00Z", "daily", now)).toBe(false);
  expect(isCurrentPeriod(null, "monthly", now)).toBe(false);
});
