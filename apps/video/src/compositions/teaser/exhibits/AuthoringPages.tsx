import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { SyntaxCode } from "../../../components/SyntaxCode";

export function AuthoringSource({ brand }: { brand: VideoBrand }) {
  const page = brand.guidelines;
  if (!page) return null;
  return (
    <div data-authoring-source style={{ padding: "32px 24px 48px 0" }}>
      {page.authoringSnippet.lines.map((line, index) => (
        <div
          key={index}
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
      ))}
    </div>
  );
}

/** A film-sized page preview; prose and palettes come from the authored page/config. */
export function AuthoringPage({ brand }: { brand: VideoBrand }) {
  const page = brand.guidelines;
  if (!page) return null;
  return (
    <article data-authoring-page style={{ padding: "38px 44px 56px" }}>
      <header
        style={{
          paddingBottom: 34,
          borderBottom: "1px solid var(--line)",
          marginBottom: 36,
        }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 44,
          }}>
          <Img
            src={staticFile(brand.logo.light)}
            alt={brand.name}
            style={{
              width: 138,
              height: 30,
              objectFit: "contain",
              objectPosition: "left",
            }}
            showInTimeline={false}
          />
          <span style={{ color: "var(--muted)", fontSize: 17 }}>
            Brand guidelines
          </span>
        </div>
        <h2
          style={{
            fontSize: 76,
            lineHeight: 1,
            letterSpacing: "-.055em",
            fontWeight: 500,
            margin: "0 0 20px",
          }}>
          {page.title}
        </h2>
        <p
          style={{
            fontSize: 22,
            lineHeight: 1.5,
            margin: 0,
            maxWidth: "40ch",
            color: "var(--muted)",
          }}>
          {page.description}
        </p>
      </header>
      {page.sections.slice(0, 2).map((section, index) => (
        <section key={section.title} style={{ marginBottom: 42 }}>
          <h3
            style={{
              fontSize: 30,
              letterSpacing: "-.03em",
              fontWeight: 500,
              margin: "0 0 14px",
            }}>
            {section.title}
          </h3>
          <p
            style={{
              fontSize: 22,
              lineHeight: 1.5,
              margin: "0 0 24px",
              maxWidth: "44ch",
            }}>
            {section.text}
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            {brand.swatches
              .filter(
                (swatch) =>
                  swatch.category === (index === 0 ? "primary" : "secondary"),
              )
              .map((swatch) => (
                <div
                  key={swatch.name}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: "1px solid var(--line)",
                  }}>
                  <div
                    style={{
                      height: 136,
                      padding: 18,
                      boxSizing: "border-box",
                      background: swatch.color,
                      color: swatch.on,
                      fontSize: 22,
                    }}>
                    {swatch.name}
                  </div>
                  <div
                    style={{
                      borderTop: "1px solid var(--line)",
                      padding: "14px 18px",
                      fontSize: 17,
                      fontFamily: "var(--type-mono)",
                      color: "var(--muted)",
                    }}>
                    {swatch.color.toUpperCase()}
                  </div>
                </div>
              ))}
          </div>
        </section>
      ))}
    </article>
  );
}
