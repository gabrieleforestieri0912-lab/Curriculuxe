"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Lista riordinabile con drag & drop nativo (maniglia ⠿) e frecce ↑↓
 * per tastiera e touch. Si trascina solo dalla maniglia: i campi di
 * testo dentro le voci restano selezionabili.
 */
export default function SortableList<T>({
  items,
  itemLabel,
  onMove,
  children,
}: {
  items: T[];
  itemLabel: (item: T, index: number) => string;
  onMove: (from: number, to: number) => void;
  children: (item: T, index: number, controls: ReactNode) => ReactNode;
}) {
  const tE = useLanguage().t.cvEditor as Record<string, string>;
  const [dragFrom, setDragFrom] = useState<number | null>(null); // solo per lo stile
  // Letto negli handler: dragover arriva prima che lo stato si aggiorni.
  const dragRef = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const startDrag = (e: DragEvent<HTMLElement>, index: number) => {
    dragRef.current = index;
    setDragFrom(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index)); // richiesto da Firefox
    const row = e.currentTarget.closest("[data-sortable-item]");
    if (row) e.dataTransfer.setDragImage(row, 16, 16);
  };

  const end = () => {
    dragRef.current = null;
    setDragFrom(null);
    setOver(null);
  };

  const arrow = "w-7 h-7 rounded-md border border-white/10 bg-white/5 text-zinc-300 hover:text-white disabled:opacity-30 text-xs";

  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const label = itemLabel(item, i);
        const controls = (
          <div className="flex items-center gap-1 shrink-0">
            <span
              draggable
              onDragStart={(e) => startDrag(e, i)}
              onDragEnd={end}
              title={tE.dragToMove}
              aria-hidden="true"
              className="w-7 h-7 grid place-items-center rounded-md text-zinc-400 hover:text-white cursor-grab active:cursor-grabbing select-none"
            >
              ⠿
            </span>
            <button type="button" className={arrow} disabled={i === 0} onClick={() => onMove(i, i - 1)} aria-label={`${tE.moveUp}: ${label}`}>
              ↑
            </button>
            <button type="button" className={arrow} disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)} aria-label={`${tE.moveDown}: ${label}`}>
              ↓
            </button>
          </div>
        );
        return (
          <div
            key={i}
            data-sortable-item
            onDragOver={(e) => {
              if (dragRef.current === null) return;
              e.preventDefault();
              setOver(i);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragRef.current !== null) onMove(dragRef.current, i);
              end();
            }}
            className={`rounded-xl transition-shadow ${over === i && dragFrom !== i ? "ring-2 ring-indigo-400/60" : ""} ${dragFrom === i ? "opacity-50" : ""}`}
          >
            {children(item, i, controls)}
          </div>
        );
      })}
    </div>
  );
}
