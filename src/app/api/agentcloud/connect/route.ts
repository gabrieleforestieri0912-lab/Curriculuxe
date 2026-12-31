import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/apiAuth";
import { CONNECT_COOKIE, CONNECT_TTL_SECONDS, createConnect } from "@/lib/agentcloud";

/** Avvia il collegamento: restituisce la pagina di consenso di AgentCloud. */
export async function POST(request: NextRequest) {
  if (!getRequestUser(request)) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const { url, cookie } = createConnect();
  const response = NextResponse.json({ url });
  response.cookies.set(CONNECT_COOKIE, cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // `lax`: il cookie viaggia nel ritorno da AgentCloud, che è una navigazione GET.
    sameSite: "lax",
    path: "/api/agentcloud",
    maxAge: CONNECT_TTL_SECONDS,
  });
  return response;
}
