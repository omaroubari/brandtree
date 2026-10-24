import type { CSSProperties, ReactNode } from "react";
import { Interactive } from "remotion";
import { headlineWordProgress } from "./headlineMotion";

/** Shared masked word reveal, including logos used as a word in a headline. */
export function HeadlineWord({
  children,
  entranceFrame,
  wordIndex,
  exit = 0,
}: {
  children: ReactNode;
  entranceFrame: number;
  wordIndex: number;
  exit?: number;
}) {
  const progress = headlineWordProgress(entranceFrame, wordIndex);
  return (
    <span
      style={{
        display: "inline-block",
        overflow: "hidden",
        padding: ".12em .045em .18em",
        margin: "-.12em -.045em -.18em",
      }}>
      <span
        style={{
          display: "inline-block",
          opacity: progress * (1 - exit),
          translate: `0px ${(1 - progress - exit) * 1.2}em`,
        }}>
        {children}
      </span>
    </span>
  );
}

function RevealTitleInner({
  text,
  entranceFrame,
  exit,
  style,
}: {
  text: string;
  entranceFrame: number;
  exit: number;
  style?: CSSProperties;
}) {
  const lines = text.split("\n").map((line) => line.split(" "));
  let order = 0;
  return (
    <div style={{ color: "var(--ink)", ...style }}>
      {lines.map((words, line) => (
        <div key={line} style={{ whiteSpace: "nowrap" }}>
          {words.map((word, index) => {
            return (
              <HeadlineWord
                key={`${index}-${word}`}
                entranceFrame={entranceFrame}
                wordIndex={order++}
                exit={exit}>
                {word}
                {index < words.length - 1 ? "\u00a0" : ""}
              </HeadlineWord>
            );
          })}
        </div>
      ))}
    </div>
  );
}
/** Each instance owns its inline keyframes in the scene source. */
export const Headline = Interactive.create({
  Component: RevealTitleInner,
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    text: { type: "string", default: "", description: "Caption" },
    entranceFrame: {
      type: "number",
      default: 0,
      description: "Word entrance clock (frames)",
      min: 0,
      hiddenFromList: false,
    },
    exit: {
      type: "number",
      default: 0,
      description: "Word exit",
      min: 0,
      max: 1,
      hiddenFromList: false,
    },
  },
});
