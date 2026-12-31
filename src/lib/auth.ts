import { createHmac, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";
import { supabase } from "@/lib/supabase/client";
import { SIGNUP_CREDITS } from "@/lib/credits";
import type { User } from "@/lib/supabase/types";

const DEV_FALLBACK_SECRET = "curriculuxe-dev-secret-change-in-production";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    // In produzione un secret prevedibile rende i token forgiabili: meglio fallire.
    throw new Error("JWT_SECRET non configurato: impossibile firmare i token in produzione");
  }
  return secret || DEV_FALLBACK_SECRET;
}

/** Durata della sessione in secondi: vale per il token firmato e per il cookie. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export function signUserToken(payload: Record<string, unknown>): string {
  const data = JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE });
  const signature = createHmac("sha256", getJwtSecret()).update(data).digest("hex");
  return `${Buffer.from(data).toString("base64")}.${signature}`;
}

export function verifyUserToken(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const data = Buffer.from(parts[0], "base64").toString("utf-8");
    const expectedSig = createHmac("sha256", getJwtSecret()).update(data).digest("hex");
    const given = Buffer.from(parts[1]);
    const expected = Buffer.from(expectedSig);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    const payload = JSON.parse(data) as Record<string, unknown>;
    // I token senza scadenza (emessi prima di questa regola) richiedono un nuovo accesso.
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Le email nuove sono salvate minuscole; quelle vecchie possono avere maiuscole. */
function emailVariants(email: string): string[] {
  return [email.trim(), email.trim().toLowerCase()];
}

export async function registerUser(email: string, password: string, name: string) {
  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .in("email", emailVariants(email))
    .limit(1)
    .maybeSingle();

  if (existing) {
    throw new Error("Email già registrata");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const { data, error } = await supabase
    .from("users")
    .insert({
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      name,
      credits: SIGNUP_CREDITS,
      language: "it",
      provider: "email",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function loginUser(email: string, password: string) {
  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .in("email", emailVariants(email))
    .limit(1)
    .maybeSingle();

  if (error || !user) {
    throw new Error("Credenziali non valide");
  }

  const valid = await verifyPassword(password, user);
  if (!valid) {
    throw new Error("Credenziali non valide");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    credits: user.credits ?? 0,
    language: user.language || "it",
  };
}

export async function findOrCreateGoogleUser(googleUser: {
  email: string;
  name: string;
  picture?: string;
  googleId: string;
}) {
  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("email", googleUser.email)
    .single();

  if (existing) {
    if (existing.provider !== "google") {
      throw new Error("Email già registrata con altro metodo. Usa il metodo originale.");
    }
    return {
      id: existing.id,
      email: existing.email,
      name: existing.name,
      picture: existing.picture,
      credits: existing.credits ?? 0,
      language: existing.language || "it",
    };
  }

  const { data, error } = await supabase
    .from("users")
    .insert({
      email: googleUser.email,
      name: googleUser.name,
      picture: googleUser.picture,
      credits: SIGNUP_CREDITS,
      language: "it",
      provider: "google",
      google_id: googleUser.googleId,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    email: data.email,
    name: data.name,
    picture: data.picture,
    credits: data.credits ?? 0,
    language: data.language || "it",
  };
}

async function verifyPassword(password: string, user: User): Promise<boolean> {
  const hashedPassword = user.password;
  if (!hashedPassword) return false;

  if (hashedPassword.length === 64 && /^[a-f0-9]+$/.test(hashedPassword)) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const shaHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    if (shaHash === hashedPassword) {
      const newHash = await bcrypt.hash(password, 12);
      await supabase
        .from("users")
        .update({ password: newHash })
        .eq("id", user.id);
      return true;
    }
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
}
