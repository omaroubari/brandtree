import { driveSearchMotion as motion } from "./timeline.ts";
import { easeInOut } from "./assetFlight.ts";

export type DriveEntry = {
  id: string;
  name: string;
  kind: "folder" | "file";
  size: string;
};
const folder = (id: string, name: string): DriveEntry => ({
  id,
  name,
  kind: "folder",
  size: "—",
});
const file = (id: string, name: string, size = "8 KB"): DriveEntry => ({
  id,
  name,
  kind: "file",
  size,
});
export const driveGoalId = "primary-reversed-svg";
const root = [
  folder("brief", "Brief"),
  folder("guidelines", "Guidelines"),
  folder("type", "Typography"),
  folder("photos", "Photography"),
  folder("social", "Social templates"),
  folder("exports", "Exports"),
  folder("source", "Source files"),
  folder("archive", "Archive"),
  folder("logos", "01_Logos"),
  folder("fonts", "02_Fonts"),
  folder("images", "03_Images"),
  folder("print", "Print artwork"),
];
const logos = [
  folder("primary", "Primary"),
  folder("secondary", "Secondary"),
  folder("mark", "Brand mark"),
  folder("lockups", "Lockups"),
  folder("legacy", "Previous versions"),
  folder("logo-source", "Source files"),
];
const primary = [
  folder("full-colour", "Full colour"),
  folder("reversed", "Reversed"),
  folder("mono", "Monochrome"),
  folder("small", "Small sizes"),
  folder("print", "Print"),
  folder("web", "Web"),
];
const reversed = [
  folder("png", "PNG"),
  folder("jpg", "JPG"),
  folder("svg", "SVG"),
  folder("eps", "EPS"),
  folder("pdf", "PDF"),
  folder("source", "Source"),
];
export const driveGoalName = "primary-reversed.svg";
const svg = [
  file(driveGoalId, driveGoalName),
  file("primary-reversed-final-svg", "primary-reversed-final.svg", "9 KB"),
  file(
    "primary-reversed-final-v2-svg",
    "primary-reversed-final-v2.svg",
    "10 KB",
  ),
  file("primary-reversed-old-svg", "primary-reversed-old.svg", "7 KB"),
  file("primary-reversed-outline-svg", "primary-reversed-outline.svg", "11 KB"),
  file("primary-reversed-small-svg", "primary-reversed-small.svg", "6 KB"),
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const progress = (frame: number, from: number, until: number) =>
  until <= from
    ? Number(frame >= until)
    : clamp((frame - from) / (until - from));
const mix = (
  frame: number,
  from: number,
  until: number,
  a: number,
  b: number,
) => a + (b - a) * easeInOut(progress(frame, from, until));
const authoredCursorKeys = [
  { frame: motion.cursorFrom, x: 490, y: 225 },
  { frame: 44, x: 465, y: 215 },
  { frame: 60, x: 170, y: 161 },
  { frame: 74, x: 170, y: 161 },
  { frame: 86, x: 140, y: 23 },
  { frame: 100, x: 140, y: 23 },
  { frame: 112, x: 140, y: 23 },
  { frame: 118, x: 140, y: 23 },
  { frame: 128, x: 10, y: -120 },
  { frame: 140, x: 10, y: -120 },
  { frame: 150, x: 150, y: 69 },
  { frame: 162, x: 150, y: 69 },
  { frame: 172, x: 150, y: 115 },
  { frame: 184, x: 150, y: 115 },
  { frame: 194, x: 180, y: 23 },
  { frame: 204, x: 250, y: 69 },
  { frame: 214, x: 190, y: 115 },
  { frame: 222, x: 220, y: 69 },
];
export const driveClicks = [
  motion.openLogos - 6,
  motion.openPrimary - 6,
  motion.openWrongVariation - 6,
  motion.backToPrimary - 6,
  motion.openReversed - 6,
  motion.openFormat - 6,
];

/** Pure authored UI state: no timers, scroll effects, or navigation side effects. */
export function driveSearchAt(frame: number, timing = motion) {
  const authoredFrame = (frame: number) =>
    frame <= 180
      ? timing.cursorFrom +
        ((frame - 32) * (timing.openFormat - timing.cursorFrom)) / 148
      : timing.openFormat +
        ((frame - 180) * (timing.cursorUntil - timing.openFormat)) / 60;
  const cursorKeys = authoredCursorKeys.map((key) => ({
    ...key,
    frame: authoredFrame(key.frame),
  }));
  const motion = timing;
  const driveClicks = [
    motion.openLogos,
    motion.openPrimary,
    motion.openWrongVariation,
    motion.backToPrimary,
    motion.openReversed,
    motion.openFormat,
  ].map(
    (frame) =>
      frame - Math.min(6, (motion.openFormat - motion.cursorFrom) / 24),
  );
  const stages = [
    {
      from: 0,
      path: [] as string[],
      entries: root,
      target: "logos",
      click: driveClicks[0],
    },
    {
      from: motion.openLogos,
      path: ["01_Logos"],
      entries: logos,
      target: "primary",
      click: driveClicks[1],
    },
    {
      from: motion.openPrimary,
      path: ["01_Logos", "Primary"],
      entries: primary,
      target: "full-colour",
      click: driveClicks[2],
    },
    {
      from: motion.openWrongVariation,
      path: ["01_Logos", "Primary", "Full colour"],
      entries: reversed,
      target: "back",
      click: driveClicks[3],
    },
    {
      from: motion.backToPrimary,
      path: ["01_Logos", "Primary"],
      entries: primary,
      target: "reversed",
      click: driveClicks[4],
    },
    {
      from: motion.openReversed,
      path: ["01_Logos", "Primary", "Reversed"],
      entries: reversed,
      target: "svg",
      click: driveClicks[5],
    },
    {
      from: motion.openFormat,
      path: ["01_Logos", "Primary", "Reversed", "SVG"],
      entries: svg,
      target: "",
      click: Infinity,
    },
  ];
  const stage =
    [...stages].reverse().find((stage) => frame >= stage.from) ?? stages[0];
  const next = cursorKeys.findIndex((key) => key.frame > frame);
  const a =
    cursorKeys[Math.max(0, next === -1 ? cursorKeys.length - 1 : next - 1)];
  const b = cursorKeys[next === -1 ? cursorKeys.length - 1 : next];
  const lastClick = [...driveClicks].reverse().find((click) => click <= frame);
  const clickAge = lastClick === undefined ? Infinity : frame - lastClick;
  const cursorX = a === b ? a.x : mix(frame, a.frame, b.frame, a.x, b.x);
  const cursorY = a === b ? a.y : mix(frame, a.frame, b.frame, a.y, b.y);
  return {
    ...stage,
    scroll:
      stage.from === 0
        ? mix(frame, motion.scrollFrom, motion.scrollUntil, 0, 230)
        : 0,
    selected: null as string | null,
    hover:
      frame >= motion.cursorUntil
        ? null
        : stage.from === motion.openFormat
          ? (stage.entries[Math.floor(cursorY / 46)]?.id ?? null)
          : frame >= stage.click - 6
            ? stage.target
            : null,
    cursor: {
      x: cursorX,
      y: cursorY,
      opacity:
        clamp((frame - motion.cursorFrom) / 10) *
        (1 - progress(frame, motion.cursorFadeFrom, motion.cursorUntil)),
      pressed: clickAge < 4,
      pulse: clickAge >= 0 && clickAge < 10 ? clickAge / 10 : null,
    },
  };
}
