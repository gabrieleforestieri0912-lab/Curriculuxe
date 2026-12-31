import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobById, formatSalary } from "@/lib/jobs";
import ShellSwitch from "@/components/ShellSwitch";
import { breadcrumbSchema, buildMetadata, jsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const { jobCatalog } = await import("@/lib/jobs");
  return jobCatalog.map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = getJobById(id);
  if (!job) return { title: "Annuncio non trovato", robots: { index: false, follow: false } };
  return buildMetadata({
    lang: "it",
    title: `${job.role} - annuncio di esempio`,
    description: `Annuncio di esempio per ${job.role}: skill e keyword tipiche con cui confrontare il tuo CV. Non è una posizione aperta.`,
    path: `/career-market/${job.id}`,
    noindex: true,
  });
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJobById(id);
  if (!job) notFound();

  return (
    <ShellSwitch>
      <div className="max-w-3xl mx-auto">
        <Link href="/career-market" className="text-sm text-zinc-500 hover:text-white">← Torna al Career Market</Link>
        <h1 className="text-3xl font-bold text-white mt-4">{job.role}</h1>
        <div className="text-zinc-400 mt-2">{job.company} · {job.location} · {job.companySize} · {job.seniority}</div>
        <div className="text-emerald-300 font-semibold mt-2">{formatSalary(job.salaryMin, job.salaryMax)}</div>
        <p className="text-sm text-amber-200/90 mt-3">Annuncio di esempio: non è una posizione aperta e lo stipendio è indicativo.</p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-white font-bold">Descrizione</h2>
          <p className="text-zinc-300 mt-2 leading-relaxed">{job.description}</p>
          <h3 className="text-white font-semibold mt-6">Skill richieste</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {job.requiredSkills.map((s) => (
              <span key={s} className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300">{s}</span>
            ))}
          </div>
          <h3 className="text-white font-semibold mt-6">Keyword</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {job.keywords.map((k) => (
              <span key={k} className="px-2 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 text-xs text-fuchsia-300">{k}</span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          <Link href={`/dashboard/discover`} className="btn-primary px-5 py-3 rounded-xl text-center text-sm font-bold text-white">
            Confrontalo con il tuo CV
          </Link>
          <Link href={`/analyze`} className="px-5 py-3 rounded-xl text-center text-sm font-bold border border-white/10 bg-white/5 text-white hover:bg-white/10">
            Analizza il tuo CV
          </Link>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@graph": [
                breadcrumbSchema("it", `/career-market/${job.id}`, [
                  { name: "Home", path: "/" },
                  { name: "Career Market", path: "/career-market" },
                  { name: job.role, path: `/career-market/${job.id}` },
                ]),
              ],
            }),
          }}
        />
      </div>
    </ShellSwitch>
  );
}
