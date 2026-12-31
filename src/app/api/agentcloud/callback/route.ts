import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/apiAuth";
import { CONNECT_COOKIE, exchangeCode, revokeKey, saveConnection, verifyConnect } from "@/lib/agentcloud";

/** Ritorno da AgentCloud: rimanda alle Impostazioni con l'esito in `?agentcloud=`. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const finish = (result: string) => {
    const response = NextResponse.redirect(new URL(`/dashboard/settings?agentcloud=${result}#agentcloud`, request.nextUrl.origin));
    response.cookies.set(CONNECT_COOKIE, "", { path: "/api/agentcloud", maxAge: 0 });
    return response;
  };

  const user = getRequestUser(request);
  const verifier = verifyConnect(params.get("state"), request.cookies.get(CONNECT_COOKIE)?.value);
  if (!user || !verifier) return finish("expired");
  if (params.get("error")) return finish("denied");

  const code = params.get("code");
  const account = code ? await exchangeCode(code, verifier) : null;
  if (!account) return finish("error");

  if (await saveConnection(user.id, account.key, account.email)) return finish("connected");
  // Una chiave che non possiamo salvare non deve restare attiva.
  await revokeKey(account.key);
  return finish("error");
}
