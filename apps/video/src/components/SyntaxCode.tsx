import type { VideoCode } from "../brand/types";

/** Highlighting is prepared offline; rendering only emits text and coloured spans. */
export function SyntaxCode({
  snippet,
  scheme,
}: {
  snippet: VideoCode;
  scheme: "light" | "dark";
}) {
  return (
    <code data-language={snippet.language} style={{ fontFamily: "inherit" }}>
      {snippet.lines.flatMap((line, index) => [
        ...line.map((token) => (
          <span key={token.offset} style={{ color: token[scheme] }}>
            {token.content}
          </span>
        )),
        index < snippet.lines.length - 1 ? "\n" : "",
      ])}
    </code>
  );
}
