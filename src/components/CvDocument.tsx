import { Fragment, type CSSProperties, type ReactNode } from "react";
import { getTemplateById } from "@/lib/templates/cvTemplates";
import { SIDEBAR_SECTIONS, sectionTitle, showsPhoto, splitItems, type CvDoc } from "@/lib/cvDoc";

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

  const entryRow = (key: number, title: string, period: string, subtitle: string, description = "") => (
    <div key={key} style={{ marginBottom: 10, breakInside: "avoid" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <strong>{title}</strong>
        <span style={{ color: t.secondaryText, fontSize: 11.5, whiteSpace: "nowrap" }}>{period}</span>
      </div>
      {subtitle && <div style={{ color: t.secondaryText }}>{subtitle}</div>}
      {description && <p style={{ margin: "3px 0 0", whiteSpace: "pre-line" }}>{description}</p>}
    </div>
  );

  // Ogni sezione per id; null = vuota, non si stampa.
  const render = (id: string): ReactNode => {
    switch (id) {
      case "summary":
        return doc.summary && section(sectionTitle(doc, "summary"), <p style={{ margin: 0, whiteSpace: "pre-line" }}>{doc.summary}</p>);
      case "experience":
        return doc.experience.length > 0 && section(sectionTitle(doc, "experience"), doc.experience.map((e, i) => entryRow(i, e.role, e.period, e.company, e.description)));
      case "education":
        return doc.education.length > 0 && section(sectionTitle(doc, "education"), doc.education.map((e, i) => entryRow(i, e.degree, e.year, e.school)));
      case "skills":
        return doc.skills && section(sectionTitle(doc, "skills"), items(doc.skills));
      case "languages":
        return doc.languages && section(sectionTitle(doc, "languages"), items(doc.languages));
      case "certifications":
        return doc.certifications && section(sectionTitle(doc, "certifications"), items(doc.certifications));
      default: {
        const custom = doc.customSections.find((c) => `custom:${c.id}` === id);
        if (!custom || (!custom.title && custom.entries.length === 0)) return null;
        return section(custom.title || sectionTitle(doc, "other"), custom.entries.map((e, i) => entryRow(i, e.title, e.period, e.subtitle, e.description)));
      }
    }
  };

  const block = (ids: string[]) => ids.map((id) => <Fragment key={id}>{render(id)}</Fragment>);
  const mainIds = twoCol ? doc.sectionOrder.filter((id) => !SIDEBAR_SECTIONS.has(id)) : doc.sectionOrder;
  const sideIds = twoCol ? doc.sectionOrder.filter((id) => SIDEBAR_SECTIONS.has(id)) : [];

  return (
    <article
      id={id}
      lang={doc.language}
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
      <header style={{ borderBottom: `2px solid ${t.accentColor}`, paddingBottom: 12, marginBottom: 18, display: "flex", alignItems: "center", gap: 18 }}>
        {showsPhoto(doc) && (
          // eslint-disable-next-line @next/next/no-img-element -- data URL inline: next/image non ottimizza nulla qui
          <img
            src={doc.personalInfo.photo}
            alt={`Foto di ${name || "profilo"}`}
            width={84}
            height={84}
            style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover", border: `2px solid ${t.accentColor}`, flexShrink: 0 }}
          />
        )}
        <div style={{ minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: t.headerStyle === "simple" ? t.textColor : t.accentColor }}>
          {name || "Nome Cognome"}
        </h1>
        {contacts.length > 0 && (
          <p style={{ margin: "6px 0 0", color: t.secondaryText, fontSize: 12 }}>{contacts.join("  •  ")}</p>
        )}
        </div>
      </header>

      {twoCol ? (
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ flex: 2, minWidth: 0 }}>{block(mainIds)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>{block(sideIds)}</div>
        </div>
      ) : (
        block(mainIds)
      )}
    </article>
  );
}
