export const dynamic = "force-static";

import { guides } from "@/content/guides";
import { absUrl } from "@/lib/seo";

export function GET() {
  const content = `# Curriculuxe

> Generatore di curriculum AI in italiano e inglese: scrive il CV dalla tua esperienza, lo adatta agli annunci e ne calcola lo score ATS.

Curriculuxe è un'applicazione web che aiuta a creare, ottimizzare e monitorare curriculum professionali con analisi ATS, generazione CV con AI e preparazione ai colloqui.

## Cosa fa
- Crea CV con 15 template (9 a colonna singola, i più leggibili per gli ATS) e li scarica in PDF o Word
- Non inventa dati: dove manca un'informazione lascia uno spazio da completare
- Analizza la compatibilità ATS di un curriculum: score 0-100, keyword mancanti e suggerimenti
- Genera CV con AI partendo da una job description o da un profilo
- Riscrive i bullet point in formato Azione + Strumento + Risultato
- Traccia ogni versione del CV inviata e lo stato delle candidature
- Simula colloqui con domande ancorate ai bullet reali del CV

## Lingue
Interfaccia bilingue: italiano (URL canonici, \`hreflang=it\`) e inglese (\`/en\`, \`hreflang=en\`).
Le guide, il Career Market e i dati salariali sono disponibili solo in italiano.

## Prezzi
- Free: 0 € — 3 crediti AI di prova, 1 CV attivo, download in PDF, nessuna carta richiesta
- Starter: 4,99 €/mese — 50 crediti AI al mese (3,99 €/mese con pagamento annuale)
- Pro: 6,99 €/mese — 500 crediti AI al mese (4,99 €/mese con pagamento annuale)
- Enterprise: 9,99 €/mese — 2000 crediti AI al mese (6,99 €/mese con pagamento annuale)

## Funzionalita (loop)
1. Discover — confronto del profilo con annunci di esempio (non posizioni aperte), con score 0-100
2. Assess — ATS score + job match + keyword mancanti con evidenze testuali
3. Tailor — diff before/after dei bullet, preview approvata, mai overwrite automatico
4. Prepare — simulazione colloqui comportamentali/STAR e system design ancorati al CV
5. Track — pipeline draft→sent→interview→offer con next action e follow-up

## Pagine principali (IT)
- [Home](${absUrl("/")})
- [Resume Score — analisi ATS gratuita](${absUrl("/resume-score")})
- [Career Market — annunci di esempio, non posizioni aperte](${absUrl("/career-market")})
- [Template CV ATS-friendly](${absUrl("/templates")})
- [Guide CV e colloqui](${absUrl("/guides")})
- [Roadmap di carriera](${absUrl("/roadmaps")})
- [Progetti da portfolio](${absUrl("/projects")})
- [Fasce salariali](${absUrl("/salaries")})
- [Confronta i tool](${absUrl("/compare")})
- [Prezzi](${absUrl("/pricing")})
- [MCP — Connect AI](${absUrl("/mcp")})
- [Documentazione](${absUrl("/docs")})
- [Changelog](${absUrl("/changelog")})
- [Chi siamo](${absUrl("/about")})
- [Registrati gratis](${absUrl("/register")})
- [Privacy Policy](${absUrl("/privacy")})
- [Termini di Servizio](${absUrl("/terms")})

## Guide
${guides.map((g) => `- [${g.title}](${absUrl(`/guides/${g.slug}`)})`).join("\n")}

## Pagine in inglese (EN)
- [Home (EN)](${absUrl("/en")})
- [Free ATS Resume Checker](${absUrl("/en/resume-score")})
- [Pricing](${absUrl("/en/pricing")})
- [ATS-Friendly Resume Templates](${absUrl("/en/templates")})
- [MCP — Connect AI](${absUrl("/en/mcp")})
- [Documentation](${absUrl("/en/docs")})
- [Changelog (EN)](${absUrl("/en/changelog")})
- [About](${absUrl("/en/about")})
- [Sign up free](${absUrl("/en/register")})

## MCP (Model Context Protocol)
In arrivo: il collegamento con ChatGPT e Claude non è ancora attivo. Nessun invio massivo di candidature.

## Contatti
- Pagina contatti: ${absUrl("/contatti")}
`;
  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
