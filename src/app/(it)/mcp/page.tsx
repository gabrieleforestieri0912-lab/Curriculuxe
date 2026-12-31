import Link from "next/link";
import ShellSwitch from "@/components/ShellSwitch";
import { breadcrumbSchema, buildMetadata, jsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  lang: "it",
  title: "Connect AI - MCP per ChatGPT e Claude, in arrivo",
  description:
    "Presto potrai usare Curriculuxe da ChatGPT e Claude tramite MCP: ricerca offerte, CV e candidature dentro l'AI che già usi.",
  path: "/mcp",
  keywords: [
    "server MCP",
    "Model Context Protocol",
    "connettore ChatGPT",
    "integrazione Claude",
    "career agent MCP",
  ],
});

export default function McpPage() {
  return (
    <ShellSwitch>
      <div className="max-w-4xl mx-auto">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(
              breadcrumbSchema("it", "/mcp", [
                { name: "Home", path: "/" },
                { name: "Connect AI", path: "/mcp" },
              ])
            ),
          }}
        />
        <h1 className="text-3xl font-bold text-white">Connect AI — MCP</h1>
        <p className="text-zinc-400 mt-2">Il tuo career agent dentro l&apos;AI che già usi.</p>

        <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
          <h2 className="text-white font-bold">In arrivo</h2>
          <p className="text-sm text-zinc-300 mt-2">Il collegamento con ChatGPT e Claude non è ancora attivo. Nel frattempo trovi l&apos;assistente AI nella tua dashboard.</p>
          <Link href="/dashboard" className="inline-block mt-4 text-sm font-semibold text-fuchsia-400 hover:text-fuchsia-300">
            Vai alla dashboard &rarr;
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-white font-bold">Cosa potrai fare</h2>
          <ul className="list-disc list-inside text-sm text-zinc-300 mt-3 space-y-1">
            <li>Cercare offerte nel Career Market</li>
            <li>Consultare i tuoi CV e lo stato delle candidature</li>
            <li>Controllare piano e crediti residui</li>
          </ul>
        </div>

        <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
          <h2 className="text-white font-bold">Le regole che seguiremo</h2>
          <ul className="list-disc list-inside text-sm text-zinc-300 mt-2 space-y-1">
            <li>Nessun accesso diretto al database, solo azioni definite.</li>
            <li>Nessuna candidatura inviata per conto tuo.</li>
          </ul>
        </div>
      </div>
    </ShellSwitch>
  );
}
