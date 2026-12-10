import { describe, expect, it } from "vitest";
import { currentCount } from "@/lib/usage";

const now = new Date("2026-12-10T10:00:00Z");

describe("contatori di utilizzo", () => {
  it("conta gli utilizzi del mese corrente", () => {
    expect(currentCount({ count: 4, resetAt: "2026-12-02T08:00:00Z" }, "monthly", now)).toBe(4);
  });

  it("azzera i contatori del mese scorso", () => {
    expect(currentCount({ count: 4, resetAt: "2026-11-30T23:00:00Z" }, "monthly", now)).toBe(0);
  });

  it("azzera i contatori giornalieri di ieri", () => {
    expect(currentCount({ count: 9, resetAt: "2026-12-09T23:59:00Z" }, "daily", now)).toBe(0);
  });

  it("nessuna riga = zero", () => {
    expect(currentCount(null, "daily", now)).toBe(0);
  });
});
