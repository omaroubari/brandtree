import { DirectionProvider } from "@base-ui/react/direction-provider";
import { useEffect, useRef, useState } from "react";
import { Input } from "../ui/input";
import { Slider } from "../ui/slider";

interface Props {
  sample: string;
  previewLabel: string;
  sizeLabel: string;
}

const min = 12;
const max = 120;

export default function WeightControls({
  sample,
  previewLabel,
  sizeLabel,
}: Props) {
  const controls = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<number>();
  const [draft, setDraft] = useState<string>();
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const specimens = useRef<HTMLElement[]>([]);
  const figureRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const figure = controls.current!.closest<HTMLElement>(
      '[data-slot="font-weights"]',
    )!;
    figureRef.current = figure;
    setDirection(figure.matches(":dir(rtl)") ? "rtl" : "ltr");
    const samples = Array.from(
      figure.querySelectorAll<HTMLElement>('[data-slot="font-weights-sample"]'),
    );
    specimens.current = samples;
    const previews = figure.querySelectorAll<HTMLElement>(
      '[data-slot="font-weights-preview"]',
    );
    function measure() {
      setSize(Math.round(parseFloat(getComputedStyle(samples[0]!).fontSize)));
      for (const preview of previews) {
        preview.toggleAttribute(
          "data-overflow",
          preview.scrollWidth > preview.clientWidth,
        );
      }
    }
    // Text can resize independently of its container as fonts load or the phrase changes.
    const observer = new ResizeObserver(measure);
    previews.forEach((preview) => observer.observe(preview));
    samples.forEach((el) => observer.observe(el));
    measure();
    return () => observer.disconnect();
  }, []);

  function resize(value: number) {
    const next = Math.min(max, Math.max(min, Math.round(value)));
    setSize(next);
    figureRef.current?.style.setProperty("--preview-size", next + "px");
  }

  return (
    <DirectionProvider direction={direction}>
      <div ref={controls} data-slot="font-weights-controls">
        <Input
          data-slot="font-weights-text-input"
          dir={direction}
          aria-label={previewLabel}
          placeholder={previewLabel}
          onChange={(event) => {
            event.currentTarget.dir = event.currentTarget.value
              ? "auto"
              : direction;
            for (const el of specimens.current) {
              el.textContent = event.currentTarget.value || sample;
            }
          }}
        />
        <label dir="ltr" data-slot="font-weights-size-field">
          <Input
            data-slot="font-weights-size-input"
            type="number"
            min={min}
            max={max}
            aria-label={sizeLabel}
            className="pr-7"
            value={draft ?? size ?? ""}
            onFocus={(event) => event.currentTarget.select()}
            onChange={({ currentTarget: input }) => {
              setDraft(input.value);
              if (input.value && input.validity.valid)
                resize(input.valueAsNumber);
            }}
            onBlur={({ currentTarget: input }) => {
              if (input.value) resize(input.valueAsNumber);
              setDraft(undefined);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <span data-slot="font-weights-size-unit" className="caption">
            px
          </span>
        </label>
        <Slider
          data-slot="font-weights-size-slider"
          min={min}
          max={max}
          value={size ?? min}
          onValueChange={resize}
          thumbProps={{ "aria-label": sizeLabel }}
        />
      </div>
    </DirectionProvider>
  );
}
