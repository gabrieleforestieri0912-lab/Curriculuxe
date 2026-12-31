import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";

const PHOTO = `data:image/jpeg;base64,${"A".repeat(20_000)}`;
const db = vi.hoisted(() => ({ cv: {} as Record<string, unknown> }));
const ai = vi.hoisted(() => ({ prompt: "" }));

vi.mock("@/lib/apiAuth", () => ({ getRequestUser: () => ({ id: "u1" }) }));
vi.mock("@/lib/credits", () => ({ consumeCredit: async () => ({ ok: true, credits: 2 }), refundCredit: vi.fn() }));
vi.mock("@/lib/ai", () => ({ FACTS_RULE: "",
  callAIText: async (prompt: string) => {
    ai.prompt = prompt;
    return JSON.stringify({ reply: "Fatto", updates: { personalInfo: { name: "Ada", city: "Roma" } } });
  },
}));
vi.mock("@/lib/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: db.cv, error: null }) }) }),
      update: (values: object) => ({ eq: async () => (Object.assign(db.cv, values), { error: null }) }),
    }),
  },
}));

import { POST } from "./route";

beforeEach(() => {
  db.cv = { id: "c1", userId: "u1", personalInfo: { name: "Ada", city: "Milano", photo: PHOTO }, summary: "Analista di dati" };
});

test("la foto non va all'AI, non le ruba spazio e resta nel CV", async () => {
  const res = await POST(
    new NextRequest("http://localhost/api/cv/chat", { method: "POST", body: JSON.stringify({ cvId: "c1", message: "Vivo a Roma" }) })
  );
  expect(res.status).toBe(200);
  expect(ai.prompt).not.toContain("base64");
  expect(ai.prompt).toContain("Analista di dati");
  expect(db.cv.personalInfo).toEqual({ name: "Ada", city: "Roma", photo: PHOTO });
});
