import { DirectionProvider } from "@base-ui/react/direction-provider";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import type { UIStrings } from "../../core/i18n-ui";
import type { ContentIconSvg } from "../../core/icons";
import { Slider } from "../ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const snapRadius = 6; // CSS pixels on either side of a dot.

type Mark = "logotype" | "brandmark";
interface Props {
  modes: {
    unit: "px" | "mm";
    label: string;
    icon: ContentIconSvg | undefined;
    full: number;
    compact: number;
  }[];
  presets: number[];
  aspects: Record<Mark, number>;
  labels: UIStrings["logo"];
  infoIcon?: ContentIconSvg;
  logotype?: ReactNode;
  brandmark?: ReactNode;
}

function rounded(value: number, step: number) {
  const precision = 1 / step;
  return Math.max(1, Math.round(value * precision)) / precision;
}

function Dimension({
  dimension,
  children,
}: {
  dimension: "artwork" | "available";
  children: string;
}) {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = line.current!;
    const label = element.querySelector("bdi")!;
    // Leave enough room for visible line segments on both sides of the text.
    const observer = new ResizeObserver(() => {
      const minimumSegment = parseFloat(getComputedStyle(label).fontSize);
      element.toggleAttribute(
        "data-stacked",
        element.clientWidth < label.offsetWidth + 2 * minimumSegment,
      );
    });
    observer.observe(element);
    observer.observe(label);
    return () => observer.disconnect();
  }, []);
  return (
    <span
      data-slot="logo-proportion-tester-dimension"
      data-dimension={dimension}
      ref={line}
      aria-hidden={dimension === "artwork" || undefined}>
      <bdi>{children}</bdi>
    </span>
  );
}

// Allow partial input while typing. Restore the normalized value on blur.
function Entry({
  value,
  unit,
  step,
  label,
  onChange,
}: {
  value: number;
  unit: string;
  step: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <span data-slot="logo-proportion-tester-entry" dir="ltr">
      <input
        data-slot="logo-proportion-tester-number"
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"}
        aria-label={label}
        min={step}
        step={step}
        value={draft ?? value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={({ currentTarget: input }) => {
          setDraft(input.value);
          if (input.value && input.validity.valid)
            onChange(input.valueAsNumber);
        }}
        onBlur={({ currentTarget: input }) => {
          if (input.value && !input.validity.valid)
            onChange(rounded(input.valueAsNumber, step));
          setDraft(undefined);
        }}
        onKeyDown={(e) => {
          const input = e.currentTarget;
          if (e.key === "Escape" || e.key === "Enter") {
            e.preventDefault();
            if (e.key === "Escape") input.value = "";
            input.blur();
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            setDraft(undefined);
            onChange(
              rounded(
                value +
                  (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1),
                step,
              ),
            );
          }
        }}
      />
      <span data-slot="logo-proportion-tester-unit">{unit}</span>
    </span>
  );
}

export default function WidthTester(props: Props) {
  const { modes, presets, labels, aspects } = props;
  const panelId = useId();
  const infoId = useId();
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const shortcuts = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<"rtl" | "ltr">();
  useEffect(
    () => setDirection(root.current?.matches(":dir(rtl)") ? "rtl" : "ltr"),
    [],
  );
  const [index, select] = useState(0);
  const [locked, setLocked] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);
  const initialRatio = (presets[0] ?? 20) / 100;
  const [dimensions, setDimensions] = useState(() =>
    modes.map(({ unit }) => ({
      available: unit === "px" ? 1280 : 210,
      ratio: initialRatio,
    })),
  );
  const { unit, full, compact } = modes[index]!;
  const { available, ratio } = dimensions[index]!;
  const step = unit === "px" ? 1 : 0.1;
  const artwork = rounded(available * ratio, step);
  const percent = Math.round((artwork / available) * 1000) / 10;
  const format = (size: number) => size + " " + unit;
  const withSize = (text: string, size: number) =>
    text.replace("{size}", "\u2066" + format(size) + "\u2069");
  // Keep the requested fraction through rounding when the available width changes.
  function update(width: number, fraction: number) {
    setDimensions(
      dimensions.map((item, i) =>
        i === index ? { available: width, ratio: fraction } : item,
      ),
    );
  }
  const setArtwork = (size: number) => update(available, size / available);
  const resize = (width: number) =>
    update(width, locked ? ratio : artwork / width);
  const choice =
    artwork > available
      ? "overflow"
      : artwork >= full
        ? "logotype"
        : artwork >= compact
          ? "brandmark"
          : "none";
  const previous = useRef({ choice, unit });
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    const last = previous.current;
    previous.current = { choice, unit };
    if (
      last.unit === unit &&
      last.choice !== choice &&
      last.choice !== "overflow" &&
      (choice === "logotype" || choice === "brandmark")
    ) {
      setFeedback(
        withSize(
          choice === "logotype" ? labels.logotypeFits : labels.brandmarkFits,
          full,
        ),
      );
      const timer = setTimeout(() => setFeedback(""), 1800);
      return () => clearTimeout(timer);
    }
    setFeedback("");
  }, [choice, unit, labels, full]);

  // Reserve the tallest possible artwork so the controls stay put during dragging.
  const heightRatio = Math.max(
    available >= full ? 1 / aspects.logotype : 0,
    available >= compact
      ? Math.min(available, full - step) / available / aspects.brandmark
      : 0,
  );
  const stops = [
    { width: compact, share: null },
    { width: full, share: null },
    ...presets.map((share) => ({
      width: rounded((available * share) / 100, step),
      share,
    })),
  ]
    .filter(({ width }) => width <= available)
    .sort((a, b) => a.width - b.width);
  const ticks = [...new Set(stops.map(({ width }) => width))];
  const max = Math.max(available, step * 2);
  const position = (width: number) => ((width - step) / (max - step)) * 100;
  const thumb = position(Math.min(artwork, available));
  useEffect(() => {
    const row = shortcuts.current!;
    const buttons = Array.from(row.querySelectorAll("button"));
    const entry = row.querySelector("label")!;
    // Keep each pill centered on its dot unless doing so would cover a
    // neighbour completely. Leave the percentage input clear at the end.
    const layout = () => {
      const width = row.getBoundingClientRect().width;
      if (!width) return;
      const limit = width - entry.getBoundingClientRect().width - 4;
      const radii = buttons.map(
        (button) => button.getBoundingClientRect().width / 2,
      );
      // Keep each center outside the adjacent pill's hit area where space permits.
      const gap = (i: number) =>
        Math.min(
          Math.max(radii[i]!, radii[i + 1]!) + 2,
          Math.max(0, (limit - 2 * Math.max(...radii)) / (buttons.length - 1)),
        );
      const centers = buttons.map(
        (button) => (Number(button.dataset.position) * width) / 100,
      );
      for (let i = 1; i < buttons.length; i++) {
        centers[i] = Math.max(centers[i]!, centers[i - 1]! + gap(i - 1));
      }
      for (let i = buttons.length - 1; i >= 0; i--) {
        const end =
          i === buttons.length - 1
            ? limit - radii[i]!
            : centers[i + 1]! - gap(i);
        centers[i] = Math.min(centers[i]!, end);
      }
      buttons.forEach((button, index) => {
        button.style.insetInlineStart = centers[index]! - radii[index]! + "px";
      });
    };
    const observer = new ResizeObserver(layout);
    for (const el of [row, entry, ...buttons]) observer.observe(el);
    layout();
    return () => observer.disconnect();
  }, [available, unit, compact, full, presets]);
  function snapToTick(value: number) {
    const width = track.current?.clientWidth;
    if (!width || value === step || value === available) return value;
    // Measure proximity in rendered pixels so the target stays usable at any scale.
    let distance = (snapRadius / width) * (max - step);
    let nearest = value;
    for (const tick of ticks) {
      const delta = Math.abs(tick - value);
      if (delta <= distance) {
        distance = delta;
        nearest = tick;
      }
    }
    return nearest;
  }
  return (
    <div ref={root} data-slot="logo-proportion-tester-test" hidden={!direction}>
      <div
        data-slot="logo-proportion-tester-modes"
        role="tablist"
        aria-label={labels.previewMedium}>
        {modes.map(({ label, unit, icon }, i) => (
          <button
            key={unit}
            type="button"
            role="tab"
            id={panelId + "-" + unit}
            aria-controls={panelId}
            data-slot="logo-proportion-tester-mode"
            data-unit={unit}
            tabIndex={index === i ? 0 : -1}
            aria-selected={index === i}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              const advance = direction === "rtl" ? -1 : 1;
              const target = {
                Home: 0,
                End: modes.length - 1,
                ArrowRight: (i + advance + modes.length) % modes.length,
                ArrowLeft: (i - advance + modes.length) % modes.length,
              }[e.key];
              if (target === undefined) return;
              e.preventDefault();
              select(target);
              (
                e.currentTarget.parentElement!.children[
                  target
                ] as HTMLButtonElement
              ).focus();
            }}>
            {icon && (
              <svg
                data-slot="logo-proportion-tester-mode-icon"
                width="14"
                height="14"
                viewBox={icon.viewBox}
                aria-hidden="true"
                focusable="false"
                dangerouslySetInnerHTML={{ __html: icon.body }}
              />
            )}
            {label}
          </button>
        ))}
      </div>
      <div
        data-slot="logo-proportion-tester-panel"
        role="tabpanel"
        id={panelId}
        tabIndex={0}
        aria-labelledby={panelId + "-" + unit}>
        <figure data-slot="logo-proportion-tester-preview" data-choice={choice}>
          <Tooltip open={infoOpen} onOpenChange={setInfoOpen}>
            <TooltipTrigger
              data-slot="logo-proportion-tester-info"
              aria-label={labels.previewInfo}
              aria-describedby={infoOpen ? infoId : undefined}
              delay={150}
              closeOnClick={false}
              onClick={() => setInfoOpen(!infoOpen)}>
              {props.infoIcon && (
                <svg
                  width="16"
                  height="16"
                  viewBox={props.infoIcon.viewBox}
                  aria-hidden="true"
                  focusable="false"
                  dangerouslySetInnerHTML={{ __html: props.infoIcon.body }}
                />
              )}
            </TooltipTrigger>
            <TooltipContent
              data-slot="logo-proportion-tester-tooltip"
              id={infoId}
              role="tooltip"
              align="end"
              dir={direction}
              className="max-w-[min(18rem,85vw)]">
              <span>
                {labels.proportionNote}
                {unit === "mm" && (
                  <span data-slot="logo-proportion-tester-print-note">
                    {" "}
                    {labels.printScaleNote}
                  </span>
                )}
              </span>
            </TooltipContent>
          </Tooltip>
          <div
            data-slot="logo-proportion-tester-measure"
            role="status"
            style={
              { "--artwork-height": heightRatio * 100 + "cqi" } as CSSProperties
            }>
            {(["logotype", "brandmark"] as const).map((mark) => (
              <div
                key={mark}
                data-slot="logo-proportion-tester-sample"
                data-mark={mark}
                hidden={choice !== mark}
                style={{
                  inlineSize: Math.min(100, (artwork / available) * 100) + "%",
                }}>
                {props[mark]}
                <Dimension dimension="artwork">{format(artwork)}</Dimension>
              </div>
            ))}
            <span data-slot="logo-proportion-tester-feedback">
              {choice === "none"
                ? labels.belowMinimum
                : choice === "overflow"
                  ? labels.tooWide
                  : feedback}
            </span>
          </div>
          <Dimension dimension="available">
            {withSize(labels.availableSize, available)}
          </Dimension>
        </figure>
        <div data-slot="logo-proportion-tester-field" data-field="available">
          <label data-slot="logo-proportion-tester-width">
            <span>{labels.availableWidth}</span>
            <Entry
              label={labels.availableWidth}
              value={available}
              unit={unit}
              step={step}
              onChange={resize}
            />
          </label>
          <div data-slot="logo-proportion-tester-presets">
            {(unit === "px"
              ? [120, 390, 768, 1280, 1920]
              : [55, 85, 148, 210, 420]
            ).map((width) => (
              <button
                key={width}
                data-slot="logo-proportion-tester-preset"
                data-width={width}
                type="button"
                aria-label={labels.availableWidth + " · " + format(width)}
                aria-pressed={available === width}
                onClick={() => resize(width)}>
                {width}
              </button>
            ))}
          </div>
        </div>
        <div data-slot="logo-proportion-tester-field" data-field="artwork">
          <label data-slot="logo-proportion-tester-width">
            <span>{labels.logoWidth}</span>
            <Entry
              label={labels.logoWidth}
              value={artwork}
              unit={unit}
              step={step}
              onChange={setArtwork}
            />
          </label>
          <div
            ref={track}
            data-slot="logo-proportion-tester-range"
            style={{ "--snap-radius": snapRadius + "px" } as CSSProperties}
            onDoubleClick={() => update(available, initialRatio)}>
            <DirectionProvider direction={direction ?? "ltr"}>
              <Slider
                min={step}
                max={max}
                step={step}
                largeStep={step * 10}
                disabled={available === step}
                value={Math.min(artwork, available)}
                thumbAlignment="center"
                thumbProps={{
                  "aria-label": labels.proportion,
                  "aria-valuetext": format(artwork) + " · " + percent + "%",
                }}
                onValueChange={(value, { reason, event }) => {
                  if (reason !== "drag" && reason !== "track-press") {
                    setArtwork(value);
                  } else if ("shiftKey" in event && event.shiftKey) {
                    update(
                      available,
                      Math.max(1, Math.round((value / available) * 20)) / 20,
                    );
                  } else {
                    setArtwork(snapToTick(value));
                  }
                }}
              />
            </DirectionProvider>
            <bdi
              data-slot="logo-proportion-tester-bubble"
              aria-hidden="true"
              style={{
                left:
                  "clamp(4ch, " +
                  (direction === "rtl" ? 100 - thumb : thumb) +
                  "%, 100% - 4ch)",
              }}>
              {format(artwork)}
            </bdi>
            {ticks.map((tick, index) => {
              // Stop each hit area halfway to its neighbour on crowded tracks.
              const previous = ticks[index - 1];
              const next = ticks[index + 1];
              const inset = (other: number | undefined) =>
                other === undefined
                  ? "0px"
                  : `max(0px, var(--snap-radius) - ${Math.abs(position(other) - position(tick)) / 2}cqi)`;
              const share = stops.find((stop) => stop.width === tick)?.share;
              return (
                <button
                  key={tick}
                  type="button"
                  data-slot="logo-proportion-tester-tick"
                  aria-label={labels.logoWidth + " · " + format(tick)}
                  aria-pressed={tick === artwork}
                  onClick={() =>
                    share == null
                      ? setArtwork(tick)
                      : update(available, share / 100)
                  }
                  onDoubleClick={(event) => event.stopPropagation()}
                  style={{
                    insetInlineStart: position(tick) + "%",
                    clipPath: `inset(0 ${inset(direction === "rtl" ? previous : next)} 0 ${inset(direction === "rtl" ? next : previous)})`,
                  }}
                />
              );
            })}
          </div>
          <div data-slot="logo-proportion-tester-presets" ref={shortcuts}>
            {stops.map(({ width, share }) => (
              <button
                key={share ?? `minimum-${width}`}
                data-slot="logo-proportion-tester-preset"
                type="button"
                data-position={position(width)}
                data-minimum={
                  share === null
                    ? width === compact
                      ? "brandmark"
                      : "logotype"
                    : undefined
                }
                data-percent={share ?? undefined}
                aria-label={
                  share === null
                    ? `${width === compact ? labels.brandmark : labels.logotype} · ${withSize(labels.minimumValue, width)}`
                    : undefined
                }
                aria-pressed={artwork === width}
                onClick={() =>
                  share === null
                    ? setArtwork(width)
                    : update(available, share / 100)
                }>
                <bdi>{share === null ? format(width) : share + "%"}</bdi>
              </button>
            ))}
            <label data-slot="logo-proportion-tester-percentage">
              <Entry
                label={labels.proportion}
                value={percent}
                unit="%"
                step={0.1}
                onChange={(p) => update(available, p / 100)}
              />
            </label>
          </div>
        </div>
        <label data-slot="logo-proportion-tester-lock">
          <input
            type="checkbox"
            checked={locked}
            onChange={(e) => setLocked(e.currentTarget.checked)}
          />
          {labels.keepProportion}
        </label>
      </div>
    </div>
  );
}
