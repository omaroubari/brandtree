import { useEffect, useRef, useState } from "react";
import { IconContext } from "@phosphor-icons/react/dist/lib/context";
import { BracketsCurlyIcon } from "@phosphor-icons/react/BracketsCurly";
import { MoonIcon } from "@phosphor-icons/react/Moon";
import { ArrowBendUpRightIcon } from "@phosphor-icons/react/ArrowBendUpRight";
import { SunIcon } from "@phosphor-icons/react/Sun";
import { ArrowBendUpLeftIcon } from "@phosphor-icons/react/ArrowBendUpLeft";
import { Button } from "brandtree/components/ui/button.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import {
  brandStyleSheet,
  defaultFont,
  resolveTypographyFonts,
} from "brandtree/brand";
import { brandtreeConfigSchema } from "brandtree/core/schema";
import {
  changedFields,
  replaceField,
  type Config,
  type Field,
  type Parts,
} from "./config";
import ControlPanel from "./ControlPanel";
import Exhibits from "./Exhibits";
import Export from "./Export";

export type Mode = "light" | "dark";
export type Controls = {
  artwork: Record<string, string>;
  initial: Config;
  config: Config;
  changes: Field[];
  edit: (field: Field, input?: HTMLElement) => string | undefined;
};

export default function Editor({
  initial,
  parts,
  artwork,
}: {
  initial: Config;
  parts: Parts;
  artwork: Record<string, string>;
}) {
  const [history, setHistory] = useState([initial]);
  const [position, seek] = useState(0);
  const [original, compare] = useState(false);
  const typing = useRef<HTMLElement | null>(null);
  const config = history[position];
  const changes = changedFields(initial, config);
  const displayed = original ? initial : config;
  const preview = resolveTypographyFonts(
    displayed.brand,
    displayed.fonts ?? [defaultFont],
  );
  const [mode, setMode] = useState<Mode>(
    initial.brand.theme.default === "dark" ? "dark" : "light",
  );
  useEffect(() => {
    if (initial.brand.theme.default === "system")
      setMode(
        matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
      );
  }, [initial]);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  function move(index: number) {
    typing.current = null;
    compare(false);
    seek(index);
  }

  function update(next: Config, input?: HTMLElement) {
    // One continuous text edit or color drag takes one undo step.
    const end = input && typing.current === input ? position : position + 1;
    const states = [...history.slice(0, end), next].slice(-100);
    setHistory(states);
    move(states.length - 1);
    typing.current = input ?? null;
  }

  function edit(field: Field, input?: HTMLElement) {
    // These values are interpolated into the live stylesheet, including
    // stacks entered through search or a locale override.
    if (
      field.path.at(-2) === "typography" &&
      typeof field.value === "string" &&
      field.value.trim() &&
      !CSS.supports("font-family", field.value)
    )
      return "Enter a font family or CSS font stack.";
    const next = replaceField(config, field);
    const result = brandtreeConfigSchema.safeParse(next);
    if (!result.success) return result.error.issues[0].message;
    update(next, input);
  }

  return (
    <IconContext.Provider value={{ size: 16, "aria-hidden": true }}>
      <style>{brandStyleSheet(preview)}</style>
      <header className="chrome">
        <strong>
          <BracketsCurlyIcon size={19} />
          Brandtree
          <span>/</span>
          <bdi>{preview.meta.name}</bdi>
        </strong>
        <ToggleGroup
          aria-label="Preview mode"
          className="segments preview-mode"
          value={[mode]}
          onValueChange={([next]) => {
            if (next === "light" || next === "dark") setMode(next);
          }}>
          {(["light", "dark"] as const).map((m) => (
            <ToggleGroupItem key={m} value={m} aria-label={m}>
              {m === "dark" ? <MoonIcon /> : <SunIcon />}
              <span>{m}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="actions">
          <Button
            variant="ghost"
            title="Undo"
            aria-label="Undo"
            disabled={!position}
            onClick={() => move(position - 1)}>
            <ArrowBendUpLeftIcon />
          </Button>
          <Button
            variant="ghost"
            title="Redo"
            aria-label="Redo"
            disabled={position === history.length - 1}
            onClick={() => move(position + 1)}>
            <ArrowBendUpRightIcon />
          </Button>
          <Button
            variant="ghost"
            aria-pressed={original}
            disabled={!changes.length}
            onClick={() => compare(!original)}>
            {original ? "Show edits" : "Original"}
          </Button>
          <Export config={config} changes={changes} parts={parts} />
        </div>
      </header>
      <div
        className="studio"
        onBlur={() => {
          typing.current = null;
        }}>
        <Exhibits name={preview.meta.name} />
        <ControlPanel
          controls={{ initial, config, changes, edit, artwork }}
          filename={parts.filename}
          mode={mode}
          reset={() => update(initial)}
        />
      </div>
    </IconContext.Provider>
  );
}
