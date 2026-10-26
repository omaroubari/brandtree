import type { ReactNode } from "react";
import { Img, staticFile } from "remotion";
import type { VideoBrand } from "../../../brand/types";

function Sidebar({
  brand,
  compact = false,
}: {
  brand: VideoBrand;
  compact?: boolean;
}) {
  const page = brand.guidelines;
  const navigation = page?.navigation ?? [{ number: "01", title: "Colour" }];
  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        padding: "24px 20px",
        borderRight: "1px solid var(--line)",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}>
      <Img
        src={staticFile(brand.logo.light)}
        alt={`${brand.name} logo`}
        style={{
          width: 155,
          height: 34,
          objectFit: "contain",
          objectPosition: "left center",
        }}
        showInTimeline={false}
      />
      <div
        style={{
          marginTop: compact ? 20 : 30,
          marginBottom: 12,
          fontSize: 18,
          color: "var(--muted)",
        }}>
        Contents
      </div>
      <nav aria-label="Sections">
        {navigation.map((item) => (
          <div
            key={item.number}
            style={{
              display: "flex",
              gap: 12,
              padding: compact ? "6px 0" : "9px 0",
              fontSize: compact ? 16 : 18,
              lineHeight: 1.2,
              fontWeight: item.title === (page?.title ?? "Colour") ? 500 : 400,
              color:
                item.title === (page?.title ?? "Colour")
                  ? "var(--ink)"
                  : "var(--muted)",
            }}>
            <span style={{ opacity: 0.55, fontVariantNumeric: "tabular-nums" }}>
              {item.number}
            </span>
            <span>{item.title}</span>
          </div>
        ))}
      </nav>
      <div
        style={{
          marginTop: "auto",
          fontSize: compact ? 14 : 16,
          lineHeight: 1.5,
        }}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          aria-hidden="true">
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M9 21h6m-3-4v4" />
        </svg>
        <div style={{ marginTop: 16 }}>English</div>
        <div style={{ marginTop: 14, color: "var(--muted)" }}>
          {brand.name}
          <br />
          Version {brand.version}
        </div>
      </div>
    </aside>
  );
}

function Swatch({ swatch }: { swatch: VideoBrand["swatches"][number] }) {
  return (
    <div style={{ flex: 1, minWidth: 0, border: "1px solid var(--line)" }}>
      <div
        style={{
          background: swatch.color,
          color: swatch.on,
          height: 118,
          padding: 20,
          boxSizing: "border-box",
          fontSize: 22,
        }}>
        {swatch.name}
      </div>
      <div
        style={{
          padding: "12px 20px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 16,
          color: "var(--muted)",
          borderTop: "1px solid var(--line)",
        }}>
        <span>{swatch.color.toUpperCase()}</span>
        <span aria-hidden="true">▢</span>
      </div>
    </div>
  );
}

export function Guidelines({
  brand,
  share = false,
}: {
  brand: VideoBrand;
  share?: boolean;
}) {
  const page = brand.guidelines;
  const sections = page?.sections ?? [{ title: "Primary colours", text: "" }];
  const primary = brand.swatches.filter(
    (swatch) => swatch.category === "primary",
  );
  const swatches = primary.length ? primary : brand.swatches.slice(0, 2);
  return (
    <GuidelinesFrame brand={brand} share={share}>
      <header
        style={{
          height: 280,
          padding: 32,
          boxSizing: "border-box",
          background: "var(--accent)",
          color: "var(--on-accent)",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}>
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}>
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            fill="none"
            stroke="currentColor"
            aria-hidden="true">
            <circle cx="17" cy="17" r="16" />
            <rect x="11" y="11" width="12" height="12" rx="1" />
            <path d="M15 11v12" />
          </svg>
          <div style={{ fontSize: 16, lineHeight: 1.4, textAlign: "right" }}>
            {brand.name}
            <br />
            Brand Guidelines
            <br />
            Version {brand.version}
          </div>
        </div>
        <h2
          style={{
            margin: "auto 0 12px",
            fontSize: 80,
            fontWeight: 500,
            letterSpacing: "-.045em",
            lineHeight: 1,
          }}>
          {page?.title ?? "Colour"}
        </h2>
        {page?.description ? (
          <p
            style={{
              margin: 0,
              maxWidth: 620,
              fontSize: 16,
              lineHeight: 1.4,
            }}>
            {page.description}
          </p>
        ) : null}
      </header>
      <div style={{ display: "flex", gap: 32, padding: 32 }}>
        <article style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 26, fontWeight: 500 }}>
            {sections[0]?.title}
          </h3>
          {sections[0]?.text ? (
            <p style={{ margin: "0 0 20px", fontSize: 16, lineHeight: 1.4 }}>
              {sections[0].text}
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 4 }}>
            {swatches.map((swatch) => (
              <Swatch key={swatch.name} swatch={swatch} />
            ))}
          </div>
          {sections[1] ? (
            <h3
              style={{
                margin: "30px 0 14px",
                fontSize: 26,
                fontWeight: 500,
              }}>
              {sections[1].title}
            </h3>
          ) : null}
          {sections[1]?.text ? (
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.4 }}>
              {sections[1].text}
            </p>
          ) : null}
        </article>
        <nav
          aria-label="On this page"
          style={{
            width: 170,
            flexShrink: 0,
            fontSize: 18,
            lineHeight: 1.5,
          }}>
          <div style={{ marginBottom: 16 }}>On this page</div>
          {sections.map((section, index) => (
            <div
              key={section.title}
              style={{
                marginBottom: 8,
                color: index === 0 ? "var(--accent)" : "var(--muted)",
              }}>
              {section.title}
            </div>
          ))}
        </nav>
      </div>
    </GuidelinesFrame>
  );
}

export function GuidelinesFrame({
  brand,
  share = false,
  compact = false,
  children,
}: {
  brand: VideoBrand;
  share?: boolean;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        border: "1px solid var(--line)",
        borderRadius: 14,
        overflow: "hidden",
        background: "var(--surface)",
        boxSizing: "border-box",
      }}>
      <div
        style={{
          height: 48,
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          background: "var(--soft)",
          borderBottom: "1px solid var(--line)",
          boxSizing: "border-box",
        }}>
        <div style={{ display: "flex", gap: 7 }} aria-hidden="true">
          {["Close", "Minimize", "Expand"].map((label) => (
            <span
              key={label}
              style={{
                width: 9,
                height: 9,
                border: "1px solid var(--muted)",
                borderRadius: "50%",
                opacity: 0.45,
              }}
            />
          ))}
        </div>
        <div
          style={{
            margin: "0 auto",
            width: 640,
            height: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            borderRadius: 6,
            background: "var(--surface)",
            border: `1px solid ${share ? "var(--accent)" : "var(--line)"}`,
            fontSize: 16,
            color: "var(--muted)",
          }}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true">
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          {brand.url}
        </div>
        <span
          style={{ fontSize: 22, color: "var(--muted)" }}
          aria-hidden="true">
          ↗
        </span>
      </div>
      <div style={{ display: "flex", height: "calc(100% - 48px)" }}>
        <Sidebar brand={brand} compact={compact} />
        <main style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
