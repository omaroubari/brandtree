import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { SyntaxCode } from "../../../components/SyntaxCode";

export function AuthoringSource({ brand }: { brand: VideoBrand }) {
  const page = brand.authoringPage;
  if (!page) return null;
  return (
    <div data-authoring-source style={{ padding: "32px 24px 48px 0" }}>
      {Array.from(page.source.matchAll(/^.*$/gm), (sourceLine, index) => {
        const line = page.snippet.lines[index];
        return (
          <div
            key={sourceLine.index}
            style={{
              display: "flex",
              fontFamily: "var(--type-mono)",
              fontSize: 24,
              lineHeight: "40px",
            }}>
            <span
              style={{
                width: 64,
                flexShrink: 0,
                paddingRight: 20,
                boxSizing: "border-box",
                textAlign: "right",
                color: "var(--muted)",
                opacity: 0.55,
              }}>
              {index + 1}
            </span>
            <pre
              style={{
                margin: 0,
                minWidth: 0,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                font: "inherit",
                flex: 1,
              }}>
              <SyntaxCode
                snippet={{ language: "mdx", lines: [line] }}
                scheme="light"
              />
              {line.length === 0 ? "\u00a0" : null}
            </pre>
          </div>
        );
      })}
    </div>
  );
}

/** Film-sized recreation of the narrow web page, with native type and vector artwork. */
export function AuthoringPage({ brand }: { brand: VideoBrand }) {
  const page = brand.authoringPage;
  if (!page) return null;
  return (
    <article
      data-authoring-page
      style={{ background: "var(--surface)", color: "var(--ink)" }}>
      <header
        style={{
          height: 360,
          boxSizing: "border-box",
          padding: "30px 40px 36px",
          display: "flex",
          flexDirection: "column",
          background: "var(--accent)",
          color: "var(--on-accent)",
        }}>
        <div
          style={{
            alignSelf: "flex-end",
            display: "flex",
            flexDirection: "column",
            textAlign: "right",
            fontSize: 15,
            lineHeight: 1.35,
            opacity: 0.85,
          }}>
          <span>{brand.name}</span>
          <span>{page.documentTitle}</span>
          <span>Version {brand.version}</span>
          <span>{page.year}©</span>
        </div>
        <div style={{ marginTop: "auto" }}>
          {page.eyebrow ? (
            <p style={{ margin: "0 0 10px", fontSize: 22, lineHeight: 1.35 }}>
              {page.eyebrow}
            </p>
          ) : null}
          <h2
            style={{
              margin: 0,
              fontSize: 78,
              fontWeight: 500,
              letterSpacing: "-.055em",
              lineHeight: 1,
            }}>
            {page.title}
          </h2>
        </div>
        <p
          style={{
            margin: "20px 0 0",
            fontSize: 21,
            lineHeight: 1.4,
            maxWidth: "46ch",
            opacity: 0.85,
          }}>
          {page.description}
        </p>
      </header>
      <div style={{ padding: "36px 40px 44px" }}>
        <h2
          style={{
            margin: "0 0 18px",
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-.035em",
            lineHeight: 1.15,
          }}>
          {page.heading}
        </h2>
        {page.sections.map((section, index) => (
          <section
            key={section.title}
            style={{ marginTop: index === 0 ? 0 : 64 }}>
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: "-.02em",
                lineHeight: 1.2,
              }}>
              {section.title}
            </h3>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                style={{
                  margin: "0 0 22px",
                  fontSize: 22,
                  lineHeight: 1.5,
                  maxWidth: "66ch",
                }}>
                {paragraph}
              </p>
            ))}
            <figure
              style={{
                margin: "26px 0 0",
                aspectRatio: section.panel.ratio,
                padding: 36,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid var(--line)",
                background: section.panel.background,
              }}>
              <Img
                src={staticFile(section.panel.logo)}
                alt={`${brand.name} — ${section.title}`}
                style={{
                  width: section.panel.width,
                  height: "auto",
                  maxHeight: "100%",
                  objectFit: "contain",
                  display: "block",
                }}
                showInTimeline={false}
              />
            </figure>
          </section>
        ))}
      </div>
    </article>
  );
}
