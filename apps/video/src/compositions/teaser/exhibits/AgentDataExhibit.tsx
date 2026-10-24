import { SyntaxCode } from "../../../components/SyntaxCode";
import type { VideoBrand } from "../../../brand/types";
import { panel, mono } from "./styles";

export function AgentDataExhibit({ brand }: { brand: VideoBrand }) {
  return (
    <div style={{ ...panel, position: "absolute", inset: 10, padding: 32 }}>
      <div style={mono}>STRUCTURED BRAND DATA / SOURCE EXCERPT</div>
      <pre
        style={{
          fontFamily: "var(--type-mono)",
          fontSize: 20,
          lineHeight: 1.65,
          marginTop: 28,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}>
        <SyntaxCode snippet={brand.snippets.agent} scheme="light" />
      </pre>
      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: 32,
          right: 32,
          display: "flex",
          height: 50,
          gap: 10,
        }}>
        {brand.swatches.slice(0, 3).map((s) => (
          <div
            key={s.name}
            style={{ background: s.color, flex: 1, borderRadius: 6 }}
          />
        ))}
      </div>
    </div>
  );
}
