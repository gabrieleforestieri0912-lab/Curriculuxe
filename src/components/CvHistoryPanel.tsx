"use client";

import { useState } from "react";
import { toCvDoc, type CvDoc } from "@/lib/cvDoc";

interface Snapshot {
  id: string;
  label: string;
  createdAt: string;
  data: Record<string, unknown>;
}

/** Storico versioni del CV: salva la versione attuale o ripristina una precedente. */
export default function CvHistoryPanel({
  cvId,
  current,
  onSave,
  onRestore,
}: {
  cvId: string;
  current: CvDoc;
  onSave: (label: string, data: CvDoc) => Promise<boolean>;
  onRestore: (doc: CvDoc) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const res = await fetch(`/api/cv/${cvId}/snapshots`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error || "Storico non disponibile");
      setSnapshots([]);
      return;
    }
    setMessage("");
    setSnapshots(data.snapshots || []);
  };

  const toggle = () => {
    setOpen(!open);
    if (!open) void refresh();
  };

  const save = async () => {
    setBusy(true);
    const ok = await onSave(`Versione del ${new Date().toLocaleString("it-IT")}`, current);
    setMessage(ok ? "Versione salvata" : "Salvataggio non riuscito");
    await refresh();
    setBusy(false);
  };

  const restore = async (s: Snapshot) => {
    if (!window.confirm(`Ripristinare "${s.label}"? La versione attuale resta nello storico.`)) return;
    setBusy(true);
    await onRestore(toCvDoc(s.data));
    await refresh();
    setMessage("Versione ripristinata");
    setBusy(false);
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <button type="button" onClick={toggle} aria-expanded={open} className="w-full flex items-center justify-between text-left">
        <h3 className="text-lg font-semibold text-white">Storico versioni</h3>
        <span className="text-zinc-400 text-sm">{open ? "Chiudi" : "Apri"}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-3">
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="w-full px-4 py-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-sm font-semibold hover:bg-indigo-500/25 disabled:opacity-50"
          >
            Salva versione attuale
          </button>
          {message && <p className="text-xs text-zinc-400" role="status">{message}</p>}
          {snapshots === null && <p className="text-xs text-zinc-500">Caricamento…</p>}
          {snapshots?.length === 0 && !message && <p className="text-xs text-zinc-500">Nessuna versione salvata.</p>}
          <ul className="space-y-2">
            {snapshots?.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{s.label}</p>
                  <p className="text-xs text-zinc-500">{new Date(s.createdAt).toLocaleString("it-IT")}</p>
                </div>
                <button type="button" onClick={() => restore(s)} disabled={busy} className="text-xs text-indigo-300 hover:text-white disabled:opacity-50 shrink-0">
                  Ripristina
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
