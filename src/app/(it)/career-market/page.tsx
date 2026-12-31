import Link from "next/link";
import { jobCatalog, formatSalary } from "@/lib/jobs";
import ShellSwitch from "@/components/ShellSwitch";
import { breadcrumbSchema, buildMetadata, jsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  lang: "it",
  title: "Career Market - Annunci di esempio per provare il tuo CV",
  description:
    "Annunci di esempio filtrabili per ruolo, città, remoto e seniority, per vedere come il tuo CV si confronta con richieste tipiche. Non sono posizioni aperte.",
  path: "/career-market",
  noindex: true,
});

export default async function CareerMarketPage(props: {
  searchParams: Promise<{ q?: string; location?: string; workplace?: string; market?: string; seniority?: string }>;
}) {
  const searchParams = await props.searchParams;
  const q = (searchParams.q || "").toLowerCase();
  const location = (searchParams.location || "").toLowerCase();
  const workplace = searchParams.workplace || "any";
  const market = searchParams.market || "any";
  const seniority = searchParams.seniority || "any";

  const filtered = jobCatalog.filter((job) => {
    if (q && !`${job.role} ${job.company} ${job.keywords.join(" ")}`.toLowerCase().includes(q)) return false;
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (workplace === "remote" && !job.remote) return false;
    if (workplace === "onsite" && job.remote) return false;
    if (market !== "any" && job.market !== market) return false;
    if (seniority !== "any" && job.seniority !== seniority) return false;
    return true;
  });

  return (
    <ShellSwitch>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Career Market</h1>
            <p className="text-zinc-400 mt-2">
              {jobCatalog.length} annunci di esempio per provare il confronto con il tuo CV
            </p>
            <p className="text-sm text-amber-200/90 mt-2 max-w-2xl">
              Non sono posizioni aperte: aziende e stipendi sono indicativi. Hai trovato un annuncio vero altrove?{" "}
              <Link href="/dashboard/cvs" className="underline underline-offset-2 hover:text-white">Incollalo e adatta il tuo CV</Link>.
            </p>
          </div>
          <Link href="/dashboard/discover" className="btn-primary px-5 py-2.5 rounded-full text-sm font-bold text-white">
            Confrontali con il tuo CV
          </Link>
        </div>

        <form method="GET" className="grid sm:grid-cols-5 gap-3 p-4 rounded-2xl border border-white/10 bg-white/[0.03] mb-6">
          <input name="q" defaultValue={searchParams.q || ""} placeholder="Ruolo o settore" className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder:text-zinc-600" />
          <input name="location" defaultValue={searchParams.location || ""} placeholder="Location" className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder:text-zinc-600" />
          <select name="workplace" defaultValue={workplace} className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm text-white">
            <option value="any">Qualsiasi sede</option>
            <option value="remote">Remoto</option>
            <option value="onsite">On-site / ibrido</option>
          </select>
          <select name="market" defaultValue={market} className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm text-white">
            <option value="any">Tutti i mercati</option>
            <option value="italia">Italia</option>
            <option value="europa">Europa</option>
            <option value="usa">USA</option>
          </select>
          <select name="seniority" defaultValue={seniority} className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm text-white">
            <option value="any">Qualsiasi seniority</option>
            <option value="junior">Junior</option>
            <option value="mid">Mid</option>
            <option value="senior">Senior</option>
          </select>
          <button type="submit" className="sm:col-span-5 btn-primary py-2.5 rounded-xl text-sm font-bold text-white">
            Applica filtri
          </button>
        </form>

        <div className="flex gap-2 flex-wrap mb-4">
          {[
            { label: "AI + ML", href: "/career-market?q=machine%20learning" },
            { label: "Remote", href: "/career-market?workplace=remote" },
            { label: "Entry", href: "/career-market?seniority=junior" },
            { label: "Senior+", href: "/career-market?seniority=senior" },
          ].map((d) => (
            <Link key={d.label} href={d.href} className="px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-zinc-300 hover:text-white">
              {d.label}
            </Link>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((job) => (
            <Link
              key={job.id}
              href={`/career-market/${job.id}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-fuchsia-500/30 hover:bg-white/[0.05] transition-colors"
            >
              <div className="text-xs text-zinc-500">{job.company} · {job.companySize}</div>
              <h3 className="text-white font-bold mt-1 line-clamp-2">{job.role}</h3>
              <div className="text-sm text-zinc-400 mt-1">{job.location} {job.remote ? "· Remoto" : ""}</div>
              <div className="text-sm text-emerald-300 font-semibold mt-2">{formatSalary(job.salaryMin, job.salaryMax)}</div>
              <p className="text-sm text-zinc-500 mt-3 line-clamp-3">{job.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {job.requiredSkills.slice(0, 4).map((s) => (
                  <span key={s} className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-300">{s}</span>
                ))}
              </div>
              <div className="text-xs text-amber-200/80 mt-3">Annuncio di esempio</div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-zinc-500 mt-10">Nessun annuncio di esempio corrisponde ai filtri.</p>
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@graph": [
                breadcrumbSchema("it", "/career-market", [
                  { name: "Home", path: "/" },
                  { name: "Career Market", path: "/career-market" },
                ]),
              ],
            }),
          }}
        />
      </div>
    </ShellSwitch>
  );
}
