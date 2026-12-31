"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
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
  const { t, lang } = useLanguage();
  const tE = t.cvEditor as Record<string, string>;
  const locale = lang === "en" ? "en-GB" : "it-IT";
  const [open, setOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const res = await fetch(`/api/cv/${cvId}/snapshots`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error || tE.historyError);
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
    const ok = await onSave(`${tE.versionOf} ${new Date().toLocaleString(locale)}`, current);
    setMessage(ok ? tE.versionSaved : tE.saveFailed);
    await refresh();
    setBusy(false);
  };

  const restore = async (s: Snapshot) => {
    if (!window.confirm(`${tE.restoreConfirm} "${s.label}"?`)) return;
    setBusy(true);
    await onRestore(toCvDoc(s.data));
    await refresh();
    setMessage(tE.restored);
    setBusy(false);
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <button type="button" onClick={toggle} aria-expanded={open} className="w-full flex items-center justify-between text-left">
        <h3 className="text-lg font-semibold text-white">{tE.history}</h3>
        <span className="text-zinc-400 text-sm">{open ? tE.close : tE.open}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-3">
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="w-full px-4 py-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-sm font-semibold hover:bg-indigo-500/25 disabled:opacity-50"
          >
            {tE.saveCurrent}
          </button>
          {message && <p className="text-xs text-zinc-400" role="status">{message}</p>}
          {snapshots === null && <p className="text-xs text-zinc-500">{tE.loading}</p>}
          {snapshots?.length === 0 && !message && <p className="text-xs text-zinc-500">{tE.noVersions}</p>}
          <ul className="space-y-2">
            {snapshots?.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{s.label}</p>
                  <p className="text-xs text-zinc-500">{new Date(s.createdAt).toLocaleString(locale)}</p>
                </div>
                <button type="button" onClick={() => restore(s)} disabled={busy} className="text-xs text-indigo-300 hover:text-white disabled:opacity-50 shrink-0">
                  {tE.restore}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
