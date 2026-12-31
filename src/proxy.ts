import { NextRequest, NextResponse } from "next/server";

const DEV_FALLBACK_SECRET = "curriculuxe-dev-secret-change-in-production";

/**
 * Verifica la firma HMAC-SHA256 del token utente usando Web Crypto.
 * Restituisce l'id utente se il token è valido, altrimenti null.
 */
async function tokenUserId(token: string): Promise<string | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? "" : DEV_FALLBACK_SECRET);
  if (!secret) return null;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    // La firma in auth.ts è calcolata sul JSON decodificato dalla base64,
    // non sulla stringa base64: decodifichiamo prima di firmare.
    // atob restituisce byte, non testo: riconvertirli con TextEncoder romperebbe
    // la firma dei nomi accentati (es. "Nicolò").
    const payload = Uint8Array.from(atob(parts[0]), (c) => c.charCodeAt(0));
    const signature = await crypto.subtle.sign("HMAC", key, payload);
    const hex = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (hex !== parts[1]) return null;
    // Stessa regola di verifyUserToken: token senza exp o scaduto = non valido.
    const { exp, id } = JSON.parse(new TextDecoder().decode(payload)) as { exp?: unknown; id?: unknown };
    if (typeof exp !== "number" || exp * 1000 < Date.now() || !id) return null;
    return String(id);
  } catch {
    return null;
  }
}

/**
 * Il token è firmato ma non revocabile: un account cancellato resterebbe
 * "loggato" sugli altri dispositivi fino alla scadenza. Una lettura per chiave
 * primaria chiude il buco. Se il database non risponde si lascia passare:
 * le API rifiutano comunque un utente che non esiste più.
 */
async function userExists(id: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return true;
  try {
    const res = await fetch(`${url}/rest/v1/users?select=id&id=eq.${encodeURIComponent(id)}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) return true;
    return ((await res.json()) as unknown[]).length > 0;
  } catch {
    return true;
  }
}

export async function proxy(request: NextRequest) {
  const userCookie = request.cookies.get("user");
  const userId = userCookie?.value ? await tokenUserId(userCookie.value) : null;

  if (!userId || !(await userExists(userId))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    const response = NextResponse.redirect(url);
    if (userCookie) response.cookies.delete("user");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
