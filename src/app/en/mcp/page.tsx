import Link from "next/link";
import ShellSwitch from "@/components/ShellSwitch";
import { breadcrumbSchema, buildMetadata, jsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  lang: "en",
  title: "Connect AI - MCP for ChatGPT and Claude, coming soon",
  description:
    "Soon you will be able to use Curriculuxe from ChatGPT and Claude through MCP: job search, resumes and applications inside the AI you already use.",
  path: "/mcp",
  keywords: [
    "MCP server",
    "Model Context Protocol",
    "ChatGPT connector",
    "Claude integration",
    "career agent MCP",
  ],
});

export default function EnglishMcpPage() {
  return (
    <ShellSwitch>
      <div className="max-w-4xl mx-auto">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(
              breadcrumbSchema("en", "/mcp", [
                { name: "Home", path: "/" },
                { name: "Connect AI", path: "/mcp" },
              ])
            ),
          }}
        />
        <h1 className="text-3xl font-bold text-white">Connect AI - MCP</h1>
        <p className="text-zinc-400 mt-2">Your career agent inside the AI you already use.</p>

        <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
          <h2 className="text-white font-bold">Coming soon</h2>
          <p className="text-sm text-zinc-300 mt-2">The connection with ChatGPT and Claude is not live yet. Meanwhile, you can use the AI assistant in your dashboard.</p>
          <Link href="/dashboard" className="inline-block mt-4 text-sm font-semibold text-fuchsia-400 hover:text-fuchsia-300">
            Go to the dashboard &rarr;
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-white font-bold">What you will be able to do</h2>
          <ul className="list-disc list-inside text-sm text-zinc-300 mt-3 space-y-1">
            <li>Search jobs in the Career Market</li>
            <li>Check your resumes and application status</li>
            <li>See your plan and remaining credits</li>
          </ul>
        </div>

        <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
          <h2 className="text-white font-bold">The rules we will follow</h2>
          <ul className="list-disc list-inside text-sm text-zinc-300 mt-2 space-y-1">
            <li>No direct database access, only named actions.</li>
            <li>It never submits applications on your behalf.</li>
          </ul>
        </div>
      </div>
    </ShellSwitch>
  );
}
