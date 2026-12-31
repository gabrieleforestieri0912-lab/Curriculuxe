"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

type Status = { connected: boolean; email: string | null };

async function request(path: string, method: string) {
  const res = await fetch(`/api/agentcloud${path}`, { method });
  if (!res.ok) throw new Error();
  return res.json();
}

const RESULTS: Record<string, string> = { connected: "resultConnected", denied: "resultDenied", expired: "resultExpired" };

/** Impostazioni → AgentCloud: collega e scollega l'account. */
export default function AgentCloudSettings() {
  const tA = useLanguage().t.agentcloud as Record<string, string>;
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  // Chiave del dizionario: il messaggio segue la lingua anche se cambia dopo.
  const [notice, setNotice] = useState<{ ok: boolean; key: string } | null>(null);

  useEffect(() => {
    const outcome = new URLSearchParams(window.location.search).get("agentcloud");
    if (outcome) window.history.replaceState(null, "", `${window.location.pathname}#agentcloud`);
    request("", "GET")
      .catch(() => ({ connected: false, email: null }))
      .then((data: Status) => {
        setStatus(data);
        if (outcome) setNotice({ ok: outcome === "connected", key: RESULTS[outcome] ?? "resultError" });
      });
  }, []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setNotice(null);
    try {
      await action();
    } catch {
      setNotice({ ok: false, key: "failed" });
    }
    setBusy(false);
  };

  const connect = () =>
    run(async () => {
      window.location.href = (await request("/connect", "POST")).url;
    });

  const disconnect = () =>
    run(async () => {
      const { revoked } = await request("", "DELETE");
      setStatus({ connected: false, email: null });
      setNotice({ ok: revoked, key: revoked ? "removed" : "removedHere" });
    });

  return (
    <section id="agentcloud" className="glass-card rounded-2xl p-6 scroll-mt-24">
      <h2 className="text-lg font-semibold text-white mb-1">AgentCloud</h2>
      <p className="text-sm text-zinc-400 mb-4">
        {tA.body}{" "}
        <a
          href="https://www.agentcloud.agency"
          target="_blank"
          rel="noopener noreferrer"
          className="text-fuchsia-400 hover:text-fuchsia-300 underline underline-offset-2"
        >
          {tA.visit}
        </a>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 break-words text-sm text-white">
          {!status ? "…" : status.connected ? `${tA.linkedAs} ${status.email ?? "AgentCloud"}` : tA.notLinked}
        </p>
        <button
          type="button"
          onClick={status?.connected ? disconnect : connect}
          disabled={busy || !status}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-white/10 bg-white/5 text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
        >
          {status?.connected ? tA.unlink : tA.link}
        </button>
      </div>
      {notice && (
        <p role="status" className={`mt-3 text-sm ${notice.ok ? "text-emerald-300" : "text-red-300"}`}>
          {tA[notice.key]}
        </p>
      )}
    </section>
  );
}
