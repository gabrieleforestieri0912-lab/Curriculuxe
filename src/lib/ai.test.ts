import { afterEach, describe, expect, it, vi } from "vitest";
import { callAIText, maskInventedMetrics } from "@/lib/ai";

describe("maskInventedMetrics", () => {
  it("copre percentuali, importi e moltiplicatori che il candidato non ha scritto", () => {
    expect(maskInventedMetrics("Abbandono -25%, ricavi €500K, 1,5 M€ e team 3x", "Manutenzione del carrello"))
      .toBe("Abbandono -[X]%, ricavi €[X]K, [X] M€ e team [X]x");
  });

  it("lascia i numeri veri, anche scritti in modo diverso", () => {
    const text = "Tempi ridotti del 30%, budget di 500.000 €";
    expect(maskInventedMetrics(text, "tempi giù del 30 per cento, budget 500000 euro")).toBe(text);
  });

  it("non tocca date, versioni e dimensioni", () => {
    const text = '{"period":"2021 - 2026","skills":"React 18.x, WCAG 2.1, 1920x1080","score":72}';
    expect(maskInventedMetrics(text, "")).toBe(text);
  });
});

describe("richieste rifiutate perché il fornitore è occupato", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  const busy = () => new Response("{}", { status: 429, headers: { "retry-after": "1" } });
  const answer = () => Response.json({ choices: [{ message: { content: "ciao" } }] });

  it("riprova e restituisce la risposta", async () => {
    vi.useFakeTimers();
    vi.stubEnv("AI_API_KEY", "test");
    const fetchMock = vi.fn().mockImplementationOnce(async () => busy()).mockImplementation(async () => answer());
    vi.stubGlobal("fetch", fetchMock);
    const result = callAIText("x");
    await vi.runAllTimersAsync();
    expect(await result).toBe("ciao");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("si ferma dopo tre tentativi", async () => {
    vi.useFakeTimers();
    vi.stubEnv("AI_API_KEY", "test");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn(async () => busy());
    vi.stubGlobal("fetch", fetchMock);
    const result = callAIText("x");
    await vi.runAllTimersAsync();
    expect(await result).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
