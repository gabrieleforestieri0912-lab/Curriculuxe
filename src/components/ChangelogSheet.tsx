import Link from "next/link";
import ShellSwitch from "@/components/ShellSwitch";
import ResourceBreadcrumb from "@/components/resources/ResourceBreadcrumb";
import { changelogText, releases, type ChangeKind } from "@/content/changelog";
import { breadcrumbSchema, jsonLd, navHref, type SiteLang } from "@/lib/seo";

const KINDS: { kind: ChangeKind; color: string }[] = [
  { kind: "new", color: "text-fuchsia-800" },
  { kind: "improved", color: "text-indigo-800" },
  { kind: "fixed", color: "text-zinc-700" },
];

function ReleaseDate({ date, lang }: { date: string; lang: SiteLang }) {
  return (
    <time dateTime={date}>
      {new Date(date).toLocaleDateString(lang === "en" ? "en-GB" : "it-IT", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })}
    </time>
  );
}

const sectionTitle = "border-b border-zinc-300 pb-2 text-lg font-bold text-indigo-900";
const row = "grid gap-x-8 gap-y-1 md:grid-cols-[9.5rem_minmax(0,1fr)]";

/** Il changelog impaginato come il CV del prodotto: un foglio chiaro sul fondo scuro del sito. */
export default function ChangelogSheet({ lang }: { lang: SiteLang }) {
  const text = changelogText[lang];

  return (
    <ShellSwitch>
      <div className="mx-auto max-w-4xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              ...breadcrumbSchema(lang, "/changelog", [
                { name: "Home", path: "/" },
                { name: "Changelog", path: "/changelog" },
              ]),
            }),
          }}
        />
        <ResourceBreadcrumb
          trail={[{ label: "Home", href: navHref(lang, "/") }, { label: "Changelog" }]}
        />

        <article className="overflow-hidden rounded-md bg-[#f8f7f4] text-zinc-800 shadow-2xl shadow-black/60">
          <div
            aria-hidden="true"
            className="h-2 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500"
          />
          <div className="px-5 py-10 sm:px-12 sm:py-14">
            <header>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
                {text.title}
              </h1>
              <p className="mt-3 text-lg text-zinc-600">{text.role}</p>
            </header>

            <section className="mt-10">
              <h2 className={sectionTitle}>{text.profile}</h2>
              <p className="mt-4 max-w-[65ch] leading-relaxed">{text.profileBody}</p>
            </section>

            <section className="mt-10">
              <h2 className={sectionTitle}>{text.experience}</h2>
              <ol className="mt-6 space-y-10">
                {releases.map((release) => (
                  <li key={release.date} id={release.date} className={`${row} scroll-mt-28`}>
                    <a
                      href={`#${release.date}`}
                      className="self-start rounded-sm pt-0.5 text-sm text-zinc-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                    >
                      <ReleaseDate date={release.date} lang={lang} />
                    </a>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold leading-snug text-zinc-950">
                        {release[lang].title}
                      </h3>
                      {KINDS.map(({ kind, color }) => {
                        const items = release[lang][kind];
                        return items ? (
                          <div key={kind} className="mt-4">
                            <h4 className={`text-sm font-bold ${color}`}>{text.kinds[kind]}</h4>
                            <ul className="mt-1.5 max-w-[65ch] list-disc space-y-1.5 pl-5 leading-relaxed marker:text-zinc-400">
                              {items.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="mt-10">
              <h2 className={sectionTitle}>{text.education}</h2>
              <div className={`${row} mt-6`}>
                <p className="pt-0.5 text-sm text-zinc-600">
                  <ReleaseDate date="2026-04-01" lang={lang} />
                </p>
                <p>{text.educationBody}</p>
              </div>
            </section>
          </div>
        </article>

        <p className="mt-8 text-center text-zinc-400">
          {text.askBefore}
          <Link
            href={navHref(lang, "/docs")}
            className="text-fuchsia-300 underline underline-offset-4 hover:text-white"
          >
            {text.askLink}
          </Link>
          .
        </p>
      </div>
    </ShellSwitch>
  );
}
