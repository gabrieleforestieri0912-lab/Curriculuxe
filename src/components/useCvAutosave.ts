"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { CvDoc } from "@/lib/cvDoc";

export type SaveStatus = "idle" | "pending" | "saving" | "saved" | "error";

const DEBOUNCE_MS = 1000;
const MAX_UNDO = 50;
const same = (a: CvDoc | null, b: CvDoc | null) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Stato del CV in modifica: salvataggio automatico (1 s dopo l'ultima
 * modifica), annulla/ripeti a passi di "pausa di scrittura", e una
 * versione di sicurezza nello storico prima della prima modifica della sessione.
 */
export function useCvAutosave(cvId: string) {
  const tE = useLanguage().t.cvEditor as Record<string, string>;
  const [doc, setDocState] = useState<CvDoc | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [past, setPast] = useState<CvDoc[]>([]);
  const [future, setFuture] = useState<CvDoc[]>([]);

  const committed = useRef<CvDoc | null>(null); // ultimo punto della cronologia
  const saved = useRef<CvDoc | null>(null); // ultimo stato scritto sul server
  const pending = useRef<CvDoc | null>(null); // modifica in attesa del debounce
  const safetySnapshot = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve()); // un salvataggio alla volta, in ordine

  const saveSnapshot = useCallback(
    async (label: string, data: CvDoc) => {
      const res = await fetch(`/api/cv/${cvId}/snapshots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, data }),
      });
      return res.ok;
    },
    [cvId]
  );

  const write = useCallback(
    async (next: CvDoc) => {
      if (same(next, saved.current)) {
        setStatus("saved");
        return;
      }
      setStatus("saving");
      if (!safetySnapshot.current && saved.current) {
        safetySnapshot.current = true;
        // Non bloccante: se lo storico non e' attivo il salvataggio continua.
        await saveSnapshot(tE.beforeEdits, saved.current).catch(() => false);
      }
      try {
        const res = await fetch(`/api/cv/${cvId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!res.ok) throw new Error(String(res.status));
        saved.current = next;
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    },
    [cvId, saveSnapshot, tE]
  );

  const persist = useCallback(
    (next: CvDoc) => {
      queue.current = queue.current.then(() => write(next));
      return queue.current;
    },
    [write]
  );

  const commit = useCallback(
    (next: CvDoc) => {
      pending.current = null;
      const prev = committed.current;
      if (prev && !same(prev, next)) {
        setPast((p) => [...p.slice(-(MAX_UNDO - 1)), prev]);
        setFuture([]);
      }
      committed.current = next;
      void persist(next);
    },
    [persist]
  );

  /** Primo caricamento dal server: niente salvataggio, cronologia vuota. */
  const load = useCallback((initial: CvDoc) => {
    setDocState(initial);
    committed.current = initial;
    saved.current = initial;
    setPast([]);
    setFuture([]);
    setStatus("idle");
  }, []);

  /** Modifica dell'utente (o della chat AI): salva dopo la pausa. */
  const setDoc = useCallback(
    (next: CvDoc) => {
      setDocState(next);
      pending.current = next;
      setStatus("pending");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => commit(next), DEBOUNCE_MS);
    },
    [commit]
  );

  const jumpTo = useCallback(
    (target: CvDoc) => {
      clearTimeout(timer.current);
      pending.current = null;
      setDocState(target);
      committed.current = target;
      void persist(target);
    },
    [persist]
  );

  const undo = useCallback(() => {
    let history = past;
    let current = committed.current;
    // Modifica non ancora "fissata": diventa il punto da cui si torna indietro.
    if (pending.current && current && !same(pending.current, current)) {
      history = [...history, current];
      current = pending.current;
    }
    const target = history[history.length - 1];
    if (!target || !current) return;
    setPast(history.slice(0, -1));
    setFuture((f) => [current, ...f]);
    jumpTo(target);
  }, [past, jumpTo]);

  const redo = useCallback(() => {
    const [target, ...rest] = future;
    if (!target || !committed.current) return;
    const current = committed.current;
    setPast((p) => [...p, current]);
    setFuture(rest);
    jumpTo(target);
  }, [future, jumpTo]);

  /** Ripristina una versione dello storico, salvando prima quella attuale. */
  const restore = useCallback(
    async (target: CvDoc) => {
      const current = pending.current || committed.current;
      if (current) await saveSnapshot(tE.beforeRestore, current).catch(() => false);
      if (current && !same(current, target)) {
        setPast((p) => [...p.slice(-(MAX_UNDO - 1)), current]);
        setFuture([]);
      }
      jumpTo(target);
    },
    [jumpTo, saveSnapshot, tE]
  );

  // Ctrl/Cmd+Z e Ctrl+Shift+Z / Ctrl+Y fuori dai campi (dentro, vale l'annulla nativo).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  // Uscita dalla pagina con una modifica in attesa: la si invia comunque.
  useEffect(() => {
    const flush = () => {
      if (!pending.current) return;
      fetch(`/api/cv/${cvId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pending.current),
        keepalive: true,
      });
      pending.current = null;
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      clearTimeout(timer.current);
      flush();
    };
  }, [cvId]);

  return {
    doc,
    status,
    load,
    setDoc,
    undo,
    redo,
    restore,
    saveSnapshot,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
