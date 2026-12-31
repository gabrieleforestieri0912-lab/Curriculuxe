import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { verifyUserToken } from "@/lib/auth";

export interface AuthedUser {
  id: string;
  email?: string;
  name?: string;
  picture?: string;
}

/**
 * Legge il cookie httpOnly `user` dalla request e ne verifica la firma.
 * Restituisce null se il cookie manca o il token non è valido.
 * Da usare nelle API routes per autenticazione e ownership check.
 */
export function getRequestUser(request: NextRequest): AuthedUser | null {
  const cookie = request.cookies.get("user");
  if (!cookie?.value) return null;

  const user = verifyUserToken(cookie.value);
  if (!user || !user.id) return null;

  return {
    id: String(user.id),
    email: user.email ? String(user.email) : undefined,
    name: user.name ? String(user.name) : undefined,
    picture: user.picture ? String(user.picture) : undefined,
  };
}

/** Come getRequestUser, per Server Components (legge il cookie da next/headers). */
export async function getServerUser(): Promise<AuthedUser | null> {
  const token = (await cookies()).get("user")?.value;
  const user = token ? verifyUserToken(token) : null;
  return user?.id ? { id: String(user.id) } : null;
}
