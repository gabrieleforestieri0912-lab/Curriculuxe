"use client";

import type { ReactNode } from "react";
import { cvTemplates } from "@/lib/templates/cvTemplates";
import type { CvDoc, CvDocEducation, CvDocExperience } from "@/lib/cvDoc";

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
    <fieldset className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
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
  const set = <K extends keyof CvDoc>(key: K, value: CvDoc[K]) => onChange({ ...doc, [key]: value });
  const setInfo = (key: keyof CvDoc["personalInfo"], value: string) =>
    set("personalInfo", { ...doc.personalInfo, [key]: value });

  const setExp = (i: number, patch: Partial<CvDocExperience>) =>
    set("experience", doc.experience.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const setEdu = (i: number, patch: Partial<CvDocEducation>) =>
    set("education", doc.education.map((e, j) => (j === i ? { ...e, ...patch } : e)));

  return (
    <div className="space-y-4">
      <Group title="Template">
        <select value={doc.template} onChange={(e) => set("template", e.target.value)} className={input}>
          {cvTemplates.map((t) => (
            <option key={t.id} value={t.id} className="bg-zinc-900">
              {t.name} — {t.description}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Dati personali">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Nome e cognome">
            <input className={input} value={doc.personalInfo.name} onChange={(e) => setInfo("name", e.target.value)} autoComplete="name" />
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
        {doc.experience.map((exp, i) => (
          <div key={i} className="rounded-xl border border-white/10 p-3 space-y-3">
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
        ))}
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
        {doc.education.map((edu, i) => (
          <div key={i} className="rounded-xl border border-white/10 p-3 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Titolo"><input className={input} value={edu.degree} onChange={(e) => setEdu(i, { degree: e.target.value })} /></Field>
              <Field label="Scuola / Università"><input className={input} value={edu.school} onChange={(e) => setEdu(i, { school: e.target.value })} /></Field>
              <Field label="Anno"><input className={input} value={edu.year} onChange={(e) => setEdu(i, { year: e.target.value })} /></Field>
            </div>
            <button type="button" className={smallBtn} onClick={() => set("education", doc.education.filter((_, j) => j !== i))}>
              Rimuovi titolo
            </button>
          </div>
        ))}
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
    </div>
  );
}
