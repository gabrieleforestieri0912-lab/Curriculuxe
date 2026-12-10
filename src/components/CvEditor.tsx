"use client";

import { useState, type ReactNode } from "react";
import { cvTemplates } from "@/lib/templates/cvTemplates";
import SortableList from "@/components/SortableList";
import { CV_LANGUAGES, MAX_PHOTO_CHARS, moveItem, photoAllowed, type CvDoc, type CvDocCustomSection, type CvDocEducation, type CvDocEntry, type CvDocExperience } from "@/lib/cvDoc";

const SECTION_NAMES: Record<string, string> = {
  summary: "Profilo professionale",
  experience: "Esperienza lavorativa",
  education: "Istruzione",
  skills: "Competenze",
  languages: "Lingue",
  certifications: "Certificazioni",
};

const PRESETS = ["Progetti", "Volontariato", "Pubblicazioni", "Premi", "Interessi"];
/** Ritaglio quadrato centrato, 320 px, JPEG: ~20-40 KB invece di foto da megabyte. */
async function resizePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const size = Math.min(320, side);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    canvas.getContext("2d")?.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const newSectionId = () => Math.random().toString(36).slice(2, 10);
const emptyEntry: CvDocEntry = { title: "", subtitle: "", period: "", description: "" };

const input =
  "w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/60";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-zinc-400 mb-1">{label}</span>
      {children}
    </label>
  );
}

function Group({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <fieldset aria-label={title} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-white">{title}</legend>
        {action}
      </div>
      {children}
    </fieldset>
  );
}

const smallBtn = "text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:text-white hover:bg-white/10";

/** Form controllato: ogni modifica restituisce un nuovo CvDoc. */
export default function CvEditor({ doc, onChange }: { doc: CvDoc; onChange: (doc: CvDoc) => void }) {
  const [photoError, setPhotoError] = useState("");
  const set = <K extends keyof CvDoc>(key: K, value: CvDoc[K]) => onChange({ ...doc, [key]: value });
  const setInfo = <K extends keyof CvDoc["personalInfo"]>(key: K, value: CvDoc["personalInfo"][K]) =>
    set("personalInfo", { ...doc.personalInfo, [key]: value });

  const uploadPhoto = async (file: File | undefined) => {
    setPhotoError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Scegli un'immagine (JPG, PNG, WebP).");
    try {
      const photo = await resizePhoto(file);
      if (photo.length > MAX_PHOTO_CHARS) return setPhotoError("Immagine troppo pesante anche dopo il ridimensionamento.");
      setInfo("photo", photo);
    } catch {
      setPhotoError("Impossibile leggere l'immagine.");
    }
  };

  const setExp = (i: number, patch: Partial<CvDocExperience>) =>
    set("experience", doc.experience.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const setEdu = (i: number, patch: Partial<CvDocEducation>) =>
    set("education", doc.education.map((e, j) => (j === i ? { ...e, ...patch } : e)));

  const setCustom = (id: string, patch: Partial<CvDocCustomSection>) =>
    set("customSections", doc.customSections.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const setEntry = (c: CvDocCustomSection, i: number, patch: Partial<CvDocEntry>) =>
    setCustom(c.id, { entries: c.entries.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  const addCustom = (title: string) => {
    const id = newSectionId();
    onChange({
      ...doc,
      customSections: [...doc.customSections, { id, title, entries: [{ ...emptyEntry }] }],
      sectionOrder: [...doc.sectionOrder, `custom:${id}`],
    });
  };
  const removeCustom = (id: string) =>
    onChange({
      ...doc,
      customSections: doc.customSections.filter((c) => c.id !== id),
      sectionOrder: doc.sectionOrder.filter((s) => s !== `custom:${id}`),
    });
  const sectionName = (id: string) =>
    SECTION_NAMES[id] || doc.customSections.find((c) => `custom:${c.id}` === id)?.title || "Sezione personalizzata";

  return (
    // lang + spellCheck si ereditano: il correttore del browser usa la lingua del CV in tutti i campi.
    <div className="space-y-4" lang={doc.language} spellCheck>
      <Group title="Template">
        <select value={doc.template} onChange={(e) => set("template", e.target.value)} className={input}>
          {cvTemplates.map((t) => (
            <option key={t.id} value={t.id} className="bg-zinc-900">
              {t.name} — {t.description}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Lingua del CV">
        <select value={doc.language} onChange={(e) => set("language", e.target.value)} className={input} aria-label="Lingua del CV">
          {Object.entries(CV_LANGUAGES).map(([code, l]) => (
            <option key={code} value={code} className="bg-zinc-900">
              {l.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-zinc-500">Decide i titoli delle sezioni e il correttore ortografico. Per tradurre il contenuto usa &quot;Traduci&quot;.</p>
      </Group>

      <Group title="Ordine delle sezioni">
        <p className="text-xs text-zinc-500">Trascina o usa le frecce. Nei template a due colonne competenze, lingue e certificazioni restano nella colonna laterale.</p>
        <SortableList items={doc.sectionOrder} itemLabel={sectionName} onMove={(a, b) => set("sectionOrder", moveItem(doc.sectionOrder, a, b))}>
          {(id, _i, controls) => (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
              <span className="text-sm text-zinc-200 truncate">{sectionName(id)}</span>
              {controls}
            </div>
          )}
        </SortableList>
      </Group>

      <Group title="Dati personali">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nome e cognome">
            <input className={input} value={doc.personalInfo.name} onChange={(e) => setInfo("name", e.target.value)} autoComplete="name" spellCheck={false} />
          </Field>
          <Field label="Email">
            <input className={input} type="email" value={doc.personalInfo.email} onChange={(e) => setInfo("email", e.target.value)} autoComplete="email" />
          </Field>
          <Field label="Telefono">
            <input className={input} type="tel" value={doc.personalInfo.phone} onChange={(e) => setInfo("phone", e.target.value)} autoComplete="tel" />
          </Field>
          <Field label="Città">
            <input className={input} value={doc.personalInfo.city} onChange={(e) => setInfo("city", e.target.value)} autoComplete="address-level2" />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {doc.personalInfo.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- anteprima di un data URL locale
            <img src={doc.personalInfo.photo} alt="Foto profilo" className="w-14 h-14 rounded-full object-cover border border-white/20" />
          ) : (
            <div className="w-14 h-14 rounded-full border border-dashed border-white/20 grid place-items-center text-[10px] text-zinc-500">Foto</div>
          )}
          <label className={`${smallBtn} cursor-pointer`}>
            {doc.personalInfo.photo ? "Cambia foto" : "Carica foto"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
          </label>
          {doc.personalInfo.photo && (
            <>
              <button type="button" className={smallBtn} onClick={() => setInfo("photo", "")}>
                Rimuovi
              </button>
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input type="checkbox" checked={doc.personalInfo.showPhoto} onChange={(e) => setInfo("showPhoto", e.target.checked)} />
                Mostra nel CV
              </label>
            </>
          )}
        </div>
        {photoError && <p className="text-xs text-red-400" role="alert">{photoError}</p>}
        {doc.personalInfo.photo && !photoAllowed(doc.template) && (
          <p className="text-xs text-amber-300">Il template ATS non mostra la foto: i sistemi di selezione automatica la scartano.</p>
        )}
        <p className="text-xs text-zinc-500">In Italia ed Europa la foto è comune; per candidature in USA e UK è meglio senza.</p>
      </Group>

      <Group title="Profilo professionale">
        <textarea className={`${input} h-28 resize-y`} value={doc.summary} onChange={(e) => set("summary", e.target.value)} placeholder="3-4 frasi: chi sei, cosa sai fare, quali risultati porti." />
      </Group>

      <Group
        title="Esperienza lavorativa"
        action={
          <button type="button" className={smallBtn} onClick={() => set("experience", [...doc.experience, { role: "", company: "", period: "", description: "" }])}>
            + Aggiungi
          </button>
        }
      >
        {doc.experience.length === 0 && <p className="text-xs text-zinc-500">Nessuna esperienza: aggiungine una.</p>}
        <SortableList items={doc.experience} itemLabel={(e, i) => e.role || `Esperienza ${i + 1}`} onMove={(a, b) => set("experience", moveItem(doc.experience, a, b))}>
        {(exp, i, controls) => (
          <div className="rounded-xl border border-white/10 p-3 space-y-3">
            <div className="flex justify-end">{controls}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Ruolo"><input className={input} value={exp.role} onChange={(e) => setExp(i, { role: e.target.value })} /></Field>
              <Field label="Azienda"><input className={input} value={exp.company} onChange={(e) => setExp(i, { company: e.target.value })} /></Field>
              <Field label="Periodo"><input className={input} value={exp.period} onChange={(e) => setExp(i, { period: e.target.value })} placeholder="2021 – Oggi" /></Field>
            </div>
            <Field label="Descrizione e risultati">
              <textarea className={`${input} h-24 resize-y`} value={exp.description} onChange={(e) => setExp(i, { description: e.target.value })} placeholder="Un risultato per riga, con numeri dove possibile." />
            </Field>
            <button type="button" className={smallBtn} onClick={() => set("experience", doc.experience.filter((_, j) => j !== i))}>
              Rimuovi esperienza
            </button>
          </div>
        )}
        </SortableList>
      </Group>

      <Group
        title="Istruzione"
        action={
          <button type="button" className={smallBtn} onClick={() => set("education", [...doc.education, { degree: "", school: "", year: "" }])}>
            + Aggiungi
          </button>
        }
      >
        {doc.education.length === 0 && <p className="text-xs text-zinc-500">Nessun titolo di studio: aggiungine uno.</p>}
        <SortableList items={doc.education} itemLabel={(e, i) => e.degree || `Titolo ${i + 1}`} onMove={(a, b) => set("education", moveItem(doc.education, a, b))}>
        {(edu, i, controls) => (
          <div className="rounded-xl border border-white/10 p-3 space-y-3">
            <div className="flex justify-end">{controls}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Titolo"><input className={input} value={edu.degree} onChange={(e) => setEdu(i, { degree: e.target.value })} /></Field>
              <Field label="Scuola / Università"><input className={input} value={edu.school} onChange={(e) => setEdu(i, { school: e.target.value })} /></Field>
              <Field label="Anno"><input className={input} value={edu.year} onChange={(e) => setEdu(i, { year: e.target.value })} /></Field>
            </div>
            <button type="button" className={smallBtn} onClick={() => set("education", doc.education.filter((_, j) => j !== i))}>
              Rimuovi titolo
            </button>
          </div>
        )}
        </SortableList>
      </Group>

      <Group title="Competenze, lingue, certificazioni">
        <Field label="Competenze (una per riga o separate da virgola)">
          <textarea className={`${input} h-20 resize-y`} value={doc.skills} onChange={(e) => set("skills", e.target.value)} />
        </Field>
        <Field label="Lingue">
          <textarea className={`${input} h-16 resize-y`} value={doc.languages} onChange={(e) => set("languages", e.target.value)} placeholder="Italiano madrelingua, Inglese C1" />
        </Field>
        <Field label="Certificazioni">
          <textarea className={`${input} h-16 resize-y`} value={doc.certifications} onChange={(e) => set("certifications", e.target.value)} />
        </Field>
      </Group>

      {doc.customSections.map((c) => (
        <Group
          key={c.id}
          title={c.title || "Sezione personalizzata"}
          action={
            <button type="button" className={smallBtn} onClick={() => removeCustom(c.id)}>
              Elimina sezione
            </button>
          }
        >
          <Field label="Titolo della sezione">
            <input className={input} value={c.title} onChange={(e) => setCustom(c.id, { title: e.target.value })} />
          </Field>
          <SortableList items={c.entries} itemLabel={(e, i) => e.title || `Voce ${i + 1}`} onMove={(a, b) => setCustom(c.id, { entries: moveItem(c.entries, a, b) })}>
            {(entry, i, controls) => (
              <div className="rounded-xl border border-white/10 p-3 space-y-3">
                <div className="flex justify-end">{controls}</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="Titolo"><input className={input} value={entry.title} onChange={(e) => setEntry(c, i, { title: e.target.value })} /></Field>
                  <Field label="Sottotitolo / Ente"><input className={input} value={entry.subtitle} onChange={(e) => setEntry(c, i, { subtitle: e.target.value })} /></Field>
                  <Field label="Periodo"><input className={input} value={entry.period} onChange={(e) => setEntry(c, i, { period: e.target.value })} /></Field>
                </div>
                <Field label="Descrizione">
                  <textarea className={`${input} h-20 resize-y`} value={entry.description} onChange={(e) => setEntry(c, i, { description: e.target.value })} />
                </Field>
                <button type="button" className={smallBtn} onClick={() => setCustom(c.id, { entries: c.entries.filter((_, j) => j !== i) })}>
                  Rimuovi voce
                </button>
              </div>
            )}
          </SortableList>
          <button type="button" className={smallBtn} onClick={() => setCustom(c.id, { entries: [...c.entries, { ...emptyEntry }] })}>
            + Aggiungi voce
          </button>
        </Group>
      ))}

      <Group title="Aggiungi una sezione">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((title) => (
            <button key={title} type="button" className={smallBtn} onClick={() => addCustom(title)}>
              + {title}
            </button>
          ))}
          <button type="button" className={smallBtn} onClick={() => addCustom("")}>
            + Sezione vuota
          </button>
        </div>
      </Group>
    </div>
  );
}
