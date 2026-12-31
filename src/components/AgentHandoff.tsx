"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

type Agent = { slug: string; name: string; owned: boolean };
type Reply = { agents?: Agent[]; reply?: string; url?: string; error?: string; connected?: boolean };

async function api(path: string, init?: RequestInit): Promise<{ ok: boolean; data: Reply }> {
  const res = await fetch(`/api/agentcloud${path}`, { headers: { "Content-Type": "application/json" }, ...init });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

const FIELD =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-sm text-white disabled:opacity-60";
const PRIMARY = "btn-primary w-full text-white py-3 rounded-full font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed";

/** Pulsante della pagina CV: passa il contenuto del CV a un agente di AgentCloud. */
export default function AgentHandoff({ cvId, disabled }: { cvId: string; disabled: boolean }) {
  const tA = useLanguage().t.agentcloud as Record<string, string>;
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="px-5 py-2.5 rounded-full font-semibold text-sm text-white border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-50"
      >
        {tA.handoff}
      </button>
      {open && <HandoffDialog cvId={cvId} onClose={() => setOpen(false)} />}
    </>
  );
}

function HandoffDialog({ cvId, onClose }: { cvId: string; onClose: () => void }) {
  const tA = useLanguage().t.agentcloud as Record<string, string>;
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [connected, setConnected] = useState(true);
  const [slug, setSlug] = useState("");
  const [instruction, setInstruction] = useState("");
  const [reply, setReply] = useState("");
  const [copied, setCopied] = useState(false);
  // Stringa vuota: errore senza un motivo dal server, si mostra il testo generico.
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // `showModal` dà blocco del focus, Esc e sfondo inerte senza codice nostro.
    dialog.current?.showModal();
    api("/agents")
      .then(({ ok, data }) => {
        const list = (ok && data.agents) || [];
        setSlug(list[0]?.slug ?? "");
        setAgents(list);
        if (ok) return;
        setConnected(data.connected !== false);
        if (data.connected !== false) setError(data.error ?? "");
      })
      .catch(() => {
        setAgents([]);
        setError("");
      });
    return () => abort.current?.abort();
  }, []);

  const connect = async () => {
    setBusy(true);
    const { data } = await api("/connect", { method: "POST" }).catch(() => ({ data: {} as Reply }));
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setError("");
    setBusy(false);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setReply("");
    setCopied(false);
    const controller = new AbortController();
    abort.current = controller;
    try {
      const { ok, data } = await api("/agents", {
        method: "POST",
        body: JSON.stringify({ agent: slug, instruction, cvId }),
        signal: controller.signal,
      });
      if (ok && data.reply) setReply(data.reply);
      else {
        if (data.connected === false) setConnected(false);
        setError(data.error ?? "");
      }
    } catch {
      if (controller.signal.aborted) return;
      setError("");
    }
    setBusy(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(reply).then(() => setCopied(true)).catch(() => {});
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="handoff-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-fuchsia-400/20 bg-[#0b0a12] p-6 text-zinc-300 backdrop:bg-black/70"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="handoff-title" className="text-lg font-semibold text-white">{tA.handoff}</h2>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label={tA.close}
          className="w-8 h-8 shrink-0 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      {agents === null ? (
        <p role="status" className="mt-4 text-sm text-zinc-400">{tA.loading}</p>
      ) : !connected ? (
        <>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">{tA.intro}</p>
          <button type="button" onClick={connect} disabled={busy} className={`${PRIMARY} mt-5`}>{tA.link}</button>
        </>
      ) : agents.length > 0 ? (
        <form onSubmit={send} className="mt-4 space-y-4">
          <label className="block text-sm font-semibold text-white">
            {tA.agent}
            <select value={slug} onChange={(e) => setSlug(e.target.value)} disabled={busy} className={FIELD}>
              {[true, false].map((owned) => {
                const group = agents.filter((a) => a.owned === owned);
                return group.length > 0 && (
                  <optgroup key={String(owned)} label={owned ? tA.mine : tA.others}>
                    {group.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
                  </optgroup>
                );
              })}
            </select>
          </label>
          <label className="block text-sm font-semibold text-white">
            {tA.task}
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              required
              maxLength={1000}
              rows={3}
              disabled={busy}
              placeholder={tA.placeholder}
              className={`${FIELD} font-normal`}
            />
          </label>
          <p className="text-xs text-zinc-400">{tA.note}</p>
          <button type="submit" disabled={busy || !instruction.trim()} className={PRIMARY}>
            {busy ? tA.working : tA.send}
          </button>
        </form>
      ) : null}

      {error !== null && <p role="alert" className="mt-4 text-sm text-red-300">{error || tA.failed}</p>}
      {reply && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-white">{tA.answer}</h3>
            <button type="button" onClick={copy} className="text-xs font-semibold text-fuchsia-400 hover:text-fuchsia-300">
              {copied ? tA.copied : tA.copy}
            </button>
          </div>
          <p role="status" className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed">{reply}</p>
          <p className="mt-2 text-xs text-zinc-400">{tA.keep}</p>
        </div>
      )}
    </dialog>
  );
}
