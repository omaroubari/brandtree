import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import { SyntaxCode } from "../../../components/SyntaxCode";

function ProductMarkdownClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <Canvas brand={brand} transparent overflow="visible">
      <Interactive.Div
        name="Semantic Markdown entrance"
        style={{
          position: "absolute",
          left: 1020,
          top: 400,
          width: 760,
          height: 560,
          padding: 40,
          boxSizing: "border-box",
          border:
            "1px solid color-mix(in srgb, var(--ink) 22%, var(--surface))",
          background: "var(--surface)",
          opacity: interpolate(frame, [4, 28], [0, 1], {
            easing: [Easing.bezier(0.22, 1, 0.36, 1)],
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [4, 28], ["-80px 0px", "0px 0px"], {
            easing: [Easing.bezier(0.22, 1, 0.36, 1)],
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            outputType: "translate",
          }),
        }}
        from={4}
        durationInFrames={224}
        trimBefore={4}>
        <div data-semantic-markdown>
          <div
            style={{
              color: "var(--muted)",
              fontFamily: "var(--type-text)",
              fontSize: 24,
              lineHeight: "24px",
            }}>
            Markdown translation
          </div>
          <pre
            style={{
              margin: "16px 0 0",
              fontFamily: "var(--type-mono)",
              fontSize: 23,
              lineHeight: 1.55,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}>
            <SyntaxCode
              snippet={brand.snippets.componentMarkdown}
              scheme="light"
            />
          </pre>
        </div>
      </Interactive.Div>
    </Canvas>
  );
}

export const ProductMarkdownClip = Interactive.create({
  Component: ProductMarkdownClipInner,
  layout: "absolute-fill",
  schema: {},
});
