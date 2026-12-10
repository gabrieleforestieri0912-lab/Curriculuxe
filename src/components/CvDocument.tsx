import type { CSSProperties, ReactNode } from "react";
import { getTemplateById } from "@/lib/templates/cvTemplates";
import { splitItems, type CvDoc } from "@/lib/cvDoc";

/**
 * Il CV impaginato con il template scelto. Unico componente usato per
 * anteprima editor, stampa PDF e pagina pubblica: cio' che si vede e'
 * cio' che si scarica. Testo vero (niente canvas): leggibile dagli ATS.
 */
export default function CvDocument({ doc, id }: { doc: CvDoc; id?: string }) {
  const t = getTemplateById(doc.template);
  const twoCol = t.layout === "two-column";
  const { name, email, phone, city } = doc.personalInfo;
  const contacts = [email, phone, city].filter(Boolean);

  const heading: CSSProperties = {
    color: t.accentColor,
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    borderBottom: `1px solid ${t.accentColor}55`,
    paddingBottom: 3,
    margin: "0 0 8px",
  };

  const section = (title: string, body: ReactNode) => (
    <section style={{ marginBottom: 16, breakInside: "avoid" }}>
      <h2 style={heading}>{title}</h2>
      {body}
    </section>
  );

  const items = (text: string) =>
    t.skillsStyle === "list" ? (
      <ul style={{ margin: 0, paddingLeft: 16 }}>
        {splitItems(text).map((s) => <li key={s}>{s}</li>)}
      </ul>
    ) : (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {splitItems(text).map((s) => (
          <span key={s} style={{ border: `1px solid ${t.accentColor}66`, borderRadius: 4, padding: "1px 7px", fontSize: 11.5 }}>{s}</span>
        ))}
      </div>
    );

  const main = (
    <>
      {doc.summary && section("Profilo professionale", <p style={{ margin: 0, whiteSpace: "pre-line" }}>{doc.summary}</p>)}
      {doc.experience.length > 0 &&
        section(
          "Esperienza lavorativa",
          doc.experience.map((e, i) => (
            <div key={i} style={{ marginBottom: 10, breakInside: "avoid" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <strong>{e.role}</strong>
                <span style={{ color: t.secondaryText, fontSize: 11.5, whiteSpace: "nowrap" }}>{e.period}</span>
              </div>
              {e.company && <div style={{ color: t.secondaryText }}>{e.company}</div>}
              {e.description && <p style={{ margin: "3px 0 0", whiteSpace: "pre-line" }}>{e.description}</p>}
            </div>
          ))
        )}
      {doc.education.length > 0 &&
        section(
          "Istruzione",
          doc.education.map((e, i) => (
            <div key={i} style={{ marginBottom: 8, breakInside: "avoid" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <strong>{e.degree}</strong>
                <span style={{ color: t.secondaryText, fontSize: 11.5 }}>{e.year}</span>
              </div>
              {e.school && <div style={{ color: t.secondaryText }}>{e.school}</div>}
            </div>
          ))
        )}
    </>
  );

  const side = (
    <>
      {doc.skills && section("Competenze", items(doc.skills))}
      {doc.languages && section("Lingue", items(doc.languages))}
      {doc.certifications && section("Certificazioni", items(doc.certifications))}
    </>
  );

  return (
    <article
      id={id}
      className="cv-document"
      style={{
        background: t.bgColor,
        color: t.textColor,
        fontFamily: t.fontFamily,
        fontSize: 13,
        lineHeight: 1.45,
        padding: "36px 40px",
        width: "100%",
        maxWidth: 794,
        margin: "0 auto",
        boxSizing: "border-box",
        printColorAdjust: "exact",
        WebkitPrintColorAdjust: "exact",
      }}
    >
      <header style={{ borderBottom: `2px solid ${t.accentColor}`, paddingBottom: 12, marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: t.headerStyle === "simple" ? t.textColor : t.accentColor }}>
          {name || "Nome Cognome"}
        </h1>
        {contacts.length > 0 && (
          <p style={{ margin: "6px 0 0", color: t.secondaryText, fontSize: 12 }}>{contacts.join("  •  ")}</p>
        )}
      </header>

      {twoCol ? (
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ flex: 2, minWidth: 0 }}>{main}</div>
          <div style={{ flex: 1, minWidth: 0 }}>{side}</div>
        </div>
      ) : (
        <>
          {main}
          {side}
        </>
      )}
    </article>
  );
}
