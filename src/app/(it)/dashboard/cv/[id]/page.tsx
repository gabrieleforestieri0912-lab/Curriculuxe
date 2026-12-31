"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import CvSideChat from "@/components/CvSideChat";
import { useLanguage } from "@/context/LanguageContext";
import CvDocument from "@/components/CvDocument";
import { CvPrintPortal, printCv } from "@/components/CvPrint";
import CvEditor from "@/components/CvEditor";
import CvHistoryPanel from "@/components/CvHistoryPanel";
import CvSharePanel from "@/components/CvSharePanel";
import { useCvAutosave, type SaveStatus } from "@/components/useCvAutosave";
import CvTranslateButton from "@/components/CvTranslateButton";
import AgentHandoff from "@/components/AgentHandoff";
import CvLengthMeter from "@/components/CvLengthMeter";
import { hasPlaceholders, toCvDoc } from "@/lib/cvDoc";

const STATUS_KEY: Record<SaveStatus, string> = {
  idle: "",
  pending: "statusPending",
  saving: "statusSaving",
  saved: "statusSaved",
  error: "statusError",
};

interface CVData {
  _id?: string;
  id?: string;
  template?: string;
  personalInfo?: { name?: string; email?: string; phone?: string; city?: string };
  summary?: string;
  experience?: Array<{ role?: string; company?: string; startDate?: string; endDate?: string; description?: string }>;
  education?: Array<{ degree?: string; school?: string; year?: string }>;
  skills?: string;
  score?: number;
  atsScore?: number;
  createdAt?: string;
  applicationVersions?: Array<Record<string, unknown>>;
  isPublic?: boolean;
  publicSlug?: string | null;
}

interface Version {
  id?: string;
  role?: string;
  company?: string;
  jobDescription?: string;
  matchScore?: number;
  missingKeywords?: string[];
  rewrittenBullets?: string[];
  suggestedSkills?: string[];
  marketGuidance?: string[];
  market?: string;
  coverLetter?: string;
  applicationEmail?: string;
  tailored?: {
    summary?: string;
    skills?: string;
    experience?: Array<{ role?: string; company?: string; description?: string; startDate?: string; endDate?: string }>;
  };
}

export default function CVPage() {
  const { t, lang } = useLanguage();
  const tCv = t.cvDetail as Record<string, string>;
  const tE = t.cvEditor as Record<string, string>;
  const tCommon = t.common as Record<string, string>;
  const router = useRouter();
  const params = useParams();
  const [cv, setCv] = useState<CVData | null>(null);
  const [loading, setLoading] = useState(true);
  const [targetCompany, setTargetCompany] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [targetMarket, setTargetMarket] = useState("italia");
  const [versionLoading, setVersionLoading] = useState(false);
  const [versionError, setVersionError] = useState("");
  const [applySuccess, setApplySuccess] = useState("");
  const [aiCoverId, setAiCoverId] = useState<string | null>(null);
  const [aiCoverError, setAiCoverError] = useState("");
  const [aiCoverErrorId, setAiCoverErrorId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  // ?edit=1 (es. dopo un import): si apre direttamente il form.
  const [mode, setMode] = useState<"preview" | "edit">(searchParams.get("edit") === "1" ? "edit" : "preview");
  const editor = useCvAutosave(String(params.id));
  const { load } = editor;

  useEffect(() => {
    // L'autenticazione è già garantita dal layout dashboard.
    async function fetchCV() {
      try {
        const res = await fetch(`/api/cv/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setCv(data);
          load(toCvDoc(data));
        } else {
          router.push("/dashboard");
        }
      } catch {
        console.error("Error fetching CV:");
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchCV();
  }, [params.id, router, load]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("curriculuxe:tailorJob");
      if (raw) {
        const tailorJob = JSON.parse(raw) as {
          company?: string;
          role?: string;
          jobDescription?: string;
          market?: string;
        };
        if (tailorJob.company) setTargetCompany(tailorJob.company);
        if (tailorJob.role) setTargetRole(tailorJob.role);
        if (tailorJob.jobDescription) setJobDescription(tailorJob.jobDescription);
        if (tailorJob.market) setTargetMarket(tailorJob.market);
        sessionStorage.removeItem("curriculuxe:tailorJob");
      }
    } catch {
      // storage non disponibile o payload malformato: ignora.
    }
  }, []);

  const handleApplyTailored = (version: Version) => {
    if (!version.tailored || !editor.doc) return;
    setVersionError("");
    // Passa dall'editor: salvataggio automatico e annullabile con "Annulla".
    editor.setDoc(
      toCvDoc({
        ...editor.doc,
        summary: version.tailored.summary,
        skills: version.tailored.skills,
        experience: version.tailored.experience,
      })
    );
    setApplySuccess(tE.applied);
  };

  const handleCreateVersion = async () => {
    if (!jobDescription.trim()) {
      setVersionError(tCv.jobRequired);
      return;
    }

    setVersionLoading(true);
    setVersionError("");

    try {
      const res = await fetch(`/api/cv/${params.id}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: targetCompany,
          role: targetRole,
          jobDescription,
          market: targetMarket,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setVersionError(data.error || tCv.versionError);
        return;
      }

      setCv((current) => ({
        ...(current || {}),
        score: data.analysis.score,
        atsScore: data.analysis.atsScore,
        applicationVersions: [data.version, ...((current as CVData)?.applicationVersions || [])],
      }));
      setTargetCompany("");
      setTargetRole("");
      setJobDescription("");
    } catch {
      console.error("Error creating version:");
      setVersionError(tCommon.networkError);
    } finally {
      setVersionLoading(false);
    }
  };

  const handleGenerateCoverLetter = async (version: Version) => {
    setAiCoverId(version.id || null);
    setAiCoverError("");
    setAiCoverErrorId(null);
    try {
      const res = await fetch("/api/cv/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cv: { ...cv, ...editor.doc },
          jobDescription: version.jobDescription,
          company: version.company,
          role: version.role,
          market: version.market || "italia",
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiCoverError(data.error || tCv.coverError);
        setAiCoverErrorId(version.id || null);
        return;
      }
      setCv((current) => {
        const versions = ((current as CVData)?.applicationVersions || []) as Version[];
        const updated = versions.map((v) =>
          v.id === version.id
            ? { ...v, coverLetter: data.coverLetter, applicationEmail: data.applicationEmail }
            : v
        );
        return { ...(current || {}), applicationVersions: updated as CVData["applicationVersions"] };
      });
    } catch {
      setAiCoverError(tCommon.networkError);
      setAiCoverErrorId(version.id || null);
    } finally {
      setAiCoverId(null);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-emerald-500/20 border-emerald-500/30";
    if (score >= 60) return "bg-yellow-500/20 border-yellow-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  if (loading) {
    return (
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
      </section>
    );
  }

  const versions = cv?.applicationVersions as Version[] | undefined;
  const doc = editor.doc ?? toCvDoc(cv as Record<string, unknown> | null);

  return (
    <section className="relative min-h-screen overflow-hidden">
      <div className="pb-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-2/3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-2xl p-5 sm:p-8 mb-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                    <div className="shrink-0">
                      <h1 className="text-2xl font-bold text-white">{tCv.title}</h1>
                      <span className="text-sm text-zinc-400 capitalize">Template: {doc.template}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => printCv(doc)}
                        className="btn-primary text-white px-5 py-2.5 rounded-full font-semibold text-sm"
                      >
                        {tE.downloadPdf}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`/api/cv/${params.id}/duplicate`, { method: "POST" });
                          if (res.ok) router.push(`/dashboard/cv/${(await res.json()).id}`);
                        }}
                        className="px-5 py-2.5 rounded-full font-semibold text-sm text-white border border-white/15 bg-white/5 hover:bg-white/10"
                      >
                        {tE.duplicate}
                      </button>
                      <button
                        type="button"
                        // Import dinamico: la libreria docx si scarica solo al click.
                        onClick={() => import("@/lib/cvDocx").then((m) => m.downloadCvDocx(doc))}
                        className="px-5 py-2.5 rounded-full font-semibold text-sm text-white border border-white/15 bg-white/5 hover:bg-white/10"
                      >
                        {tE.downloadDocx}
                      </button>
                      {/* La copia parte dal CV salvato: aspetta che le modifiche in corso siano scritte. */}
                      <CvTranslateButton
                        cvId={String(params.id)}
                        language={doc.language}
                        disabled={editor.status === "pending" || editor.status === "saving"}
                      />
                      <AgentHandoff
                        cvId={String(params.id)}
                        disabled={editor.status === "pending" || editor.status === "saving"}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1" role="tablist">
                      {(["preview", "edit"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          role="tab"
                          aria-selected={mode === m}
                          onClick={() => setMode(m)}
                          className={`px-4 py-1.5 rounded-full text-sm ${mode === m ? "bg-indigo-500/25 text-white" : "text-zinc-400 hover:text-white"}`}
                        >
                          {m === "preview" ? tE.preview : tE.edit}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${editor.status === "error" ? "text-red-400" : "text-zinc-400"}`} role="status" aria-live="polite">
                        {tE[STATUS_KEY[editor.status]]}
                      </span>
                      <button type="button" onClick={editor.undo} disabled={!editor.canUndo} title={`${tE.undo} (Ctrl+Z)`} className="px-3 py-1.5 rounded-lg text-sm border border-white/10 bg-white/5 text-zinc-300 hover:text-white disabled:opacity-40">                        {tE.undo}
                      </button>
                      <button type="button" onClick={editor.redo} disabled={!editor.canRedo} title={`${tE.redo} (Ctrl+Shift+Z)`} className="px-3 py-1.5 rounded-lg text-sm border border-white/10 bg-white/5 text-zinc-300 hover:text-white disabled:opacity-40">                        {tE.redo}
                      </button>
                    </div>
                  </div>

                  {hasPlaceholders(doc) && (
                    <p className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                      {tE.placeholdersHint}
                    </p>
                  )}

                  {mode === "edit" && editor.doc ? (
                    <CvEditor doc={editor.doc} onChange={editor.setDoc} />
                  ) : (
                    <div className="rounded-xl overflow-hidden shadow-2xl">
                      <CvDocument doc={doc} />
                    </div>
                  )}
                  <div className="mt-3">
                    <CvLengthMeter doc={doc} />
                  </div>
                  <p className="text-xs text-zinc-500 mt-3">
                    {tE.pdfHint}
                  </p>
                  <CvPrintPortal doc={doc} />
                </motion.div>
              </div>

              <div className="lg:w-1/3 space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className={`glass-card rounded-2xl p-6 border ${getScoreBg(cv?.score || 0)}`}
                >
                  <h3 className="text-lg font-semibold text-white mb-4">{tCv.score}</h3>
                  <div className="flex items-center justify-center mb-4">
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="56" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                        <motion.circle
                          cx="64"
                          cy="64"
                          r="56"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray="351"
                          initial={{ strokeDashoffset: 351 }}
                          animate={{ strokeDashoffset: 351 - (351 * (cv?.score || 0)) / 100 }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className={getScoreColor(cv?.score || 0)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-3xl font-bold ${getScoreColor(cv?.score || 0)}`}>
                          {cv?.score || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-center text-zinc-400 text-sm">
                    {cv?.score && cv.score >= 80 ? tCv.scoreHigh : cv?.score && cv.score >= 60 ? tCv.scoreMid : tCv.scoreLow}
                  </p>
                </motion.div>

                {cv && (
                  <CvSharePanel cvId={String(params.id)} initialPublic={!!cv.isPublic} initialSlug={cv.publicSlug ?? null} />
                )}

                {editor.doc && (
                  <CvHistoryPanel cvId={String(params.id)} current={editor.doc} onSave={editor.saveSnapshot} onRestore={editor.restore} />
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <CvSideChat
                    cvId={String(params.id)}
                    lang={lang}
                    onCvUpdated={(updated) => editor.setDoc(toCvDoc({ ...doc, ...updated }))}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="glass-card rounded-2xl p-6"
                >
                  <h3 className="text-lg font-semibold text-white mb-4">{tCv.versionTitle}</h3>
                  <p className="text-zinc-400 text-sm mb-4">
                    {tCv.versionDesc}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <input
                      value={targetCompany}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTargetCompany(e.target.value)}
                      placeholder={tCommon.company}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm "
                    />
                    <input
                      value={targetRole}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTargetRole(e.target.value)}
                      placeholder={tCommon.role}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm "
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      { id: "italia", label: tCommon.italy },
                      { id: "europa", label: tCommon.europe },
                      { id: "usa", label: tCommon.usa },
                    ].map((market) => (
                      <button
                        key={market.id}
                        type="button"
                        onClick={() => setTargetMarket(market.id)}
                        className={`rounded-xl px-3 py-2 text-sm transition-all ${
                          targetMarket === market.id
                            ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                            : "bg-white/5 text-zinc-400 border border-white/10 hover:text-white"
                        }`}
                      >
                        {market.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={jobDescription}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setJobDescription(e.target.value)}
                    placeholder={tCv.jobPlaceholder}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm h-32 resize-none"
                  />
                  {versionError && <p className="text-red-400 text-sm mt-2">{versionError}</p>}
                  {applySuccess && <p className="text-emerald-400 text-sm mt-2">{applySuccess}</p>}
                  <button
                    onClick={handleCreateVersion}
                    disabled={versionLoading || !jobDescription.trim()}
                    className="btn-primary w-full text-white py-3 rounded-full font-semibold text-sm mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {versionLoading ? tCv.creatingVersion : tCv.createVersion}
                  </button>
                </motion.div>

                {versions && versions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28 }}
                    className="glass-card rounded-2xl p-6"
                  >
                    <h3 className="text-lg font-semibold text-white mb-4">{tCv.savedApplications}</h3>
                    <div className="space-y-4">
                      {versions.slice(0, 4).map((version) => (
                        <div key={version.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div>
                              <p className="text-white font-medium">{version.role}</p>
                              <p className="text-zinc-500 text-sm">{version.company}</p>
                            </div>
                            <span className="px-2 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs">
                              Match {version.matchScore ?? "--"}/100
                            </span>
                          </div>
                          {version.missingKeywords && version.missingKeywords.length > 0 && (
                            <>
                              <p className="text-zinc-500 text-xs mb-2">{tCv.missingKeywords}</p>
                              <div className="flex flex-wrap gap-2 mb-3">
                                {version.missingKeywords.slice(0, 8).map((keyword) => (
                                  <span key={keyword} className="px-2 py-1 rounded-full bg-red-500/15 text-red-300 text-xs">
                                    {keyword}
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                          {version.rewrittenBullets && version.rewrittenBullets.length > 0 && (
                            <p className="text-zinc-400 text-xs">
                              {tCv.firstBullet}: {version.rewrittenBullets[0]}
                            </p>
                          )}
                          {version.suggestedSkills && version.suggestedSkills.length > 0 && (
                            <div className="mt-3">
                              <p className="text-zinc-500 text-xs mb-2">{tCv.suggestedSkills}</p>
                              <div className="flex flex-wrap gap-2">
                                {version.suggestedSkills.slice(0, 8).map((skill) => (
                                  <span key={skill} className="px-2 py-1 rounded-full bg-indigo-500/15 text-indigo-300 text-xs">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {version.marketGuidance && version.marketGuidance.length > 0 && (
                            <div className="mt-3 rounded-lg bg-white/5 p-3">
                              <p className="text-zinc-500 text-xs mb-2">{tCv.marketRules} {version.market}</p>
                              <ul className="space-y-1">
                                {version.marketGuidance.map((tip) => (
                                  <li key={tip} className="text-zinc-400 text-xs">- {tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {(version.coverLetter || version.applicationEmail) && (
                            <details className="mt-3">
                              <summary className="cursor-pointer text-indigo-300 text-sm">{tCv.coverAndEmail}</summary>
                              {version.coverLetter && (
                                <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-black/30 p-3 text-xs text-zinc-300">
                                  {version.coverLetter}
                                </pre>
                              )}
                              {version.applicationEmail && (
                                <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-black/30 p-3 text-xs text-zinc-300">
                                  {version.applicationEmail}
                                </pre>
                              )}
                            </details>
                          )}
                          <button
                            onClick={() => handleGenerateCoverLetter(version)}
                            disabled={aiCoverId === version.id}
                            className="w-full mt-3 px-4 py-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-sm font-semibold hover:bg-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {aiCoverId === version.id ? (
                              <>
                                <div className="animate-spin w-3.5 h-3.5 border-2 border-indigo-300 border-t-transparent rounded-full"></div>
                                {tCommon.generating}
                              </>
                            ) : (
                              <>
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                {tCv.generateCover}
                              </>
                            )}
                          </button>
                          {aiCoverErrorId === version.id && aiCoverError && (
                            <p className="text-red-400 text-xs mt-2">{aiCoverError}</p>
                          )}
                          {version.tailored && (
                            <details className="mt-3">
                              <summary className="cursor-pointer text-emerald-300 text-sm">
                                {tCv.tailoredCv}
                              </summary>
                              {version.tailored.summary && (
                                <div className="mt-3 rounded-lg bg-white/5 p-3">
                                  <p className="text-zinc-500 text-xs mb-1">{tCv.tailoredProfile}</p>
                                  <p className="text-zinc-300 text-xs leading-relaxed">{version.tailored.summary}</p>
                                </div>
                              )}
                              {version.tailored.skills && (
                                <div className="mt-3 rounded-lg bg-white/5 p-3">
                                  <p className="text-zinc-500 text-xs mb-1">{tCv.tailoredSkills}</p>
                                  <p className="text-zinc-300 text-xs">{version.tailored.skills}</p>
                                </div>
                              )}
                              {version.tailored.experience && version.tailored.experience.length > 0 && (
                                <div className="mt-3 rounded-lg bg-white/5 p-3">
                                  <p className="text-zinc-500 text-xs mb-1">{tCv.tailoredExperience}</p>
                                  {version.tailored.experience.map((exp, i) => (
                                    <p key={i} className="text-zinc-300 text-xs leading-relaxed mb-1">
                                      {exp.role && <span className="text-white font-medium">{exp.role}: </span>}
                                      {exp.description}
                                    </p>
                                  ))}
                                </div>
                              )}
                              <button
                                onClick={() => handleApplyTailored(version)}
                                className="w-full mt-3 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold hover:bg-emerald-500/25 transition-all"
                              >
                                {tCv.apply}
                              </button>
                            </details>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card rounded-2xl p-6"
                >
                  <h3 className="text-lg font-semibold text-white mb-4">{tCv.details}</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <span className="text-zinc-400">Template</span>
                      <span className="text-white capitalize">{cv?.template}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <span className="text-zinc-400">{tCv.created}</span>
                      <span className="text-white">
                        {cv?.createdAt ? new Date(cv.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "it-IT") : "---"}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <span className="text-zinc-400">{tCv.completedSections}</span>
                      <span className="text-white">
                        {[doc.personalInfo.name, doc.summary, doc.experience.length, doc.education.length, doc.skills]
                          .filter(Boolean).length}/5
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
