"use client";

import { useState } from "react";

/** Link pubblico al CV: attiva, copia, rigenera (revoca il vecchio) o disattiva. */
export default function CvSharePanel({
  cvId,
  initialPublic,
  initialSlug,
}: {
  cvId: string;
  initialPublic: boolean;
  initialSlug: string | null;
}) {
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [slug, setSlug] = useState(initialSlug);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const url = slug && typeof window !== "undefined" ? `${window.location.origin}/cv/${slug}` : "";

  const update = async (next: boolean, regenerate = false) => {
    const previous = isPublic;
    setIsPublic(next); // ottimistico: l'interruttore risponde subito
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/cv/${cvId}/share`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: next, regenerate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setIsPublic(data.isPublic);
      setSlug(data.publicSlug);
      if (regenerate) setMessage("Nuovo link creato: quello vecchio non funziona più.");
    } catch (e) {
      setIsPublic(previous);
      setMessage((e as Error).message || "Operazione non riuscita");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(url).catch(() => {});
    setMessage("Link copiato");
  };

  return (
    <div className="glass-card rounded-2xl p-6 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Link pubblico</h3>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" role="switch" checked={isPublic} disabled={busy} onChange={(e) => update(e.target.checked)} aria-label="CV pubblico" />
          {isPublic ? "Attivo" : "Privato"}
        </label>
      </div>
      <p className="text-xs text-zinc-500">
        Chi ha il link vede il CV completo, compresi email e telefono. Non è indicizzato dai motori di ricerca.
      </p>
      {isPublic && url && (
        <>
          <div className="flex gap-2">
            <input readOnly value={url} aria-label="Link pubblico" className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200" onFocus={(e) => e.target.select()} />
            <button type="button" onClick={copy} className="px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 hover:bg-indigo-500/30">
              Copia
            </button>
          </div>
          <div className="flex gap-3 text-xs">
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-300 hover:text-white">
              Apri
            </a>
            <button type="button" disabled={busy} onClick={() => update(true, true)} className="text-zinc-400 hover:text-white disabled:opacity-50">
              Rigenera link
            </button>
          </div>
        </>
      )}
      {message && <p className="text-xs text-zinc-400" role="status">{message}</p>}
    </div>
  );
}
