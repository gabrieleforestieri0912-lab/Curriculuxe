import { describe, expect, it, vi } from "vitest";
import { signUserToken, verifyUserToken } from "@/lib/auth";

describe("token di sessione", () => {
  it("accetta un token appena firmato", () => {
    expect(verifyUserToken(signUserToken({ id: "u1" }))?.id).toBe("u1");
  });

  it("rifiuta un token con payload alterato", () => {
    const [, sig] = signUserToken({ id: "u1" }).split(".");
    const forged = Buffer.from(JSON.stringify({ id: "admin", exp: 9e9 })).toString("base64");
    expect(verifyUserToken(`${forged}.${sig}`)).toBeNull();
  });

  it("rifiuta un token scaduto", () => {
    const token = signUserToken({ id: "u1" });
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);
    expect(verifyUserToken(token)).toBeNull();
    vi.useRealTimers();
  });
});
