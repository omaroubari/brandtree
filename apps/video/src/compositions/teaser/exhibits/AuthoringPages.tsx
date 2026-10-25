import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { SyntaxCode } from "../../../components/SyntaxCode";

export function AuthoringSource({ brand }: { brand: VideoBrand }) {
  const page = brand.authoringPage;
  if (!page) return null;
  return (
    <div data-authoring-source style={{ padding: "32px 24px 48px 0" }}>
      {page.snippet.lines.map((line, index) => (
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

/** The actual generated web-app article, captured locally for deterministic renders. */
export function AuthoringPage({ brand }: { brand: VideoBrand }) {
  const page = brand.authoringPage;
  if (!page) return null;
  return (
    <div data-authoring-page>
      <Img
        src={staticFile(page.capture.path)}
        alt="Generated English Logotype page with primary and reversed logo examples"
        width={page.capture.width}
        height={page.capture.height}
        style={{ display: "block", width: "100%", height: "auto" }}
        showInTimeline={false}
      />
    </div>
  );
}
