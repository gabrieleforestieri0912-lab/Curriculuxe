import Link from "next/link";
import ShellSwitch from "@/components/ShellSwitch";
import ResourceBreadcrumb from "@/components/resources/ResourceBreadcrumb";
import { docs, type DocBlock } from "@/content/docs";
import { TARGET_LIMITS } from "@/lib/companies";
import { SIGNUP_CREDITS } from "@/lib/credits";
import { breadcrumbSchema, jsonLd, navHref, type SiteLang } from "@/lib/seo";
import { CREDITS_PER_PLAN, PRICES } from "@/lib/stripe";
import { LIMITS } from "@/lib/usage";

const PLANS = ["free", "starter", "pro", "enterprise"];
const inlineLink = "text-fuchsia-300 underline underline-offset-4 hover:text-white";

function PlansTable({ lang }: { lang: SiteLang }) {
  const text = docs[lang].plansTable;
  const euro = (cents: number) =>
    (cents / 100).toLocaleString(lang === "en" ? "en-GB" : "it-IT", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: cents ? 2 : 0,
    });
  const count = (value: number) => (value === 0 ? text.none : String(value));

  const rows: [string, (plan: string) => string][] = [
    [text.price, (plan) => euro(PRICES[plan] ?? 0)],
    [text.credits, (plan) => String(CREDITS_PER_PLAN[plan] ?? SIGNUP_CREDITS)],
    [text.tailoring, (plan) => count(LIMITS[plan].tailoring)],
    [text.coverLetter, (plan) => count(LIMITS[plan].cover_letter)],
    [text.behavioral, (plan) => count(LIMITS[plan].behavioral)],
    [text.negotiation, (plan) => count(LIMITS[plan].negotiation)],
    [text.targets, (plan) => count(TARGET_LIMITS[plan])],
  ];

  return (
    <>
      <p id="plans-caption" className="max-w-[68ch] leading-relaxed">{text.caption}</p>
      <div
        className="overflow-x-auto rounded-xl border border-white/10"
        role="region"
        aria-labelledby="plans-caption"
        tabIndex={0}
      >
        <table aria-labelledby="plans-caption" className="w-full min-w-[34rem] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white">
              <th scope="col" className="px-4 py-3 font-semibold">{text.feature}</th>
              {PLANS.map((plan) => (
                <th key={plan} scope="col" className="px-4 py-3 text-right font-semibold capitalize">
                  {plan}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-zinc-300">
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row" className="px-4 py-3 font-normal">{label}</th>
                {PLANS.map((plan) => (
                  <td key={plan} className="px-4 py-3 text-right tabular-nums">{value(plan)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Block({ block, lang }: { block: DocBlock; lang: SiteLang }) {
  if ("plans" in block) return <PlansTable lang={lang} />;
  if ("p" in block) return <p className="max-w-[68ch] leading-relaxed">{block.p}</p>;
  if ("note" in block)
    return (
      <p className="max-w-[68ch] border-l-2 border-fuchsia-400 pl-4 leading-relaxed text-zinc-200">
        {block.note}
      </p>
    );
  if ("steps" in block)
    return (
      <ol className="max-w-[68ch] list-decimal space-y-2 pl-6 leading-relaxed marker:font-semibold marker:text-fuchsia-300">
        {block.steps.map((step) => (
          <li key={step} className="pl-1.5">{step}</li>
        ))}
      </ol>
    );
  return (
    <dl className="divide-y divide-white/5 border-y border-white/5">
      {block.list.map(([term, detail]) => (
        <div key={term} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="font-semibold text-white">{term}</dt>
          <dd className="max-w-[60ch] leading-relaxed">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function DocsGuide({ lang }: { lang: SiteLang }) {
  const text = docs[lang];
  const index = (
    <ul className="space-y-1 text-sm">
      {text.sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="block rounded-md py-1.5 text-zinc-400 transition-colors hover:text-white"
          >
            {section.title}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <ShellSwitch>
      <div className="mx-auto max-w-6xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              ...breadcrumbSchema(lang, "/docs", [
                { name: "Home", path: "/" },
                { name: text.title, path: "/docs" },
              ]),
            }),
          }}
        />
        <ResourceBreadcrumb
          trail={[{ label: "Home", href: navHref(lang, "/") }, { label: text.title }]}
        />

        <header className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{text.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-zinc-300">{text.lead}</p>
        </header>

        <div className="mt-10 grid gap-x-14 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <details className="mb-10 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 lg:hidden">
            <summary className="cursor-pointer font-semibold text-white">{text.indexLabel}</summary>
            <nav aria-label={text.indexLabel} className="mt-3">{index}</nav>
          </details>
          <aside className="hidden lg:block">
            <nav aria-label={text.indexLabel} className="sticky top-28">
              <p className="mb-3 text-sm font-semibold text-white">{text.indexLabel}</p>
              {index}
            </nav>
          </aside>

          <div className="min-w-0 space-y-14 text-zinc-300">
            {text.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="text-2xl font-bold tracking-tight text-white">{section.title}</h2>
                <div className="mt-4 space-y-5">
                  {section.blocks.map((block, position) => (
                    <Block key={position} block={block} lang={lang} />
                  ))}
                </div>
                {section.open && (
                  <Link
                    href={navHref(lang, section.open.href)}
                    className="mt-6 inline-block rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    {section.open.label}
                  </Link>
                )}
              </section>
            ))}

            <footer className="space-y-2 border-t border-white/10 pt-8">
              <p>
                {text.help.before}
                <Link href={navHref(lang, "/contatti")} className={inlineLink}>{text.help.link}</Link>.
              </p>
              <p>
                {text.changes.before}
                <Link href={navHref(lang, "/changelog")} className={inlineLink}>{text.changes.link}</Link>.
              </p>
            </footer>
          </div>
        </div>
      </div>
    </ShellSwitch>
  );
}
