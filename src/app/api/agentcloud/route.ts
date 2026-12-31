import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/apiAuth";
import { deleteConnection, getConnection, revokeKey } from "@/lib/agentcloud";

/** Stato del collegamento con AgentCloud. */
export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const connection = await getConnection(user.id);
  return NextResponse.json({ connected: Boolean(connection), email: connection?.email ?? null });
}

export async function DELETE(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const connection = await getConnection(user.id);
  const revoked = connection ? await revokeKey(connection.key) : true;
  if (!(await deleteConnection(user.id))) {
    return NextResponse.json({ error: "Non è stato possibile scollegare. Riprova." }, { status: 500 });
  }
  // `revoked: false`: la chiave è sparita da qui ma AgentCloud non ha confermato.
  return NextResponse.json({ ok: true, revoked });
}
