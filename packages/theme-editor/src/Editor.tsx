import { Button } from "brandtree/components/ui/button.tsx";
import { Input } from "brandtree/components/ui/input.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import Choice from "./Choice";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "brandtree/components/ui/collapsible.tsx";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Sun,
  Moon,
  Undo2,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  brandStyleSheet,
  shadeSteps,
  schemeRoles,
  colorToHex,
  resolveColor,
  contrastRatio,
  contrastGrade,
  type BrandConfig,
  type BrandTheme,
} from "brandtree/brand";
import type { configParts } from "./source";
import Exhibits from "./Exhibits";
import Export from "./Export";

type Mode = Exclude<BrandTheme["default"], "system">;
const groups = ["Canvas", "Buttons", "Surfaces", "Status", "Charts", "Sidebar"];
function groupFor(role: string) {
  if (role.startsWith("sidebar")) return "Sidebar";
  if (role.startsWith("chart")) return "Charts";
  if (role.startsWith("destructive")) return "Status";
  if (/^(card|popover|muted)/.test(role)) return "Surfaces";
  if (/^(primary|secondary|accent)/.test(role)) return "Buttons";
  return "Canvas";
}
function PanelSection({
  title,
  defaultOpen = false,
  children,
}: {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <Collapsible defaultOpen={defaultOpen}>
      <h2>
        <CollapsibleTrigger>
          {title}
          <ChevronDown aria-hidden="true" />
        </CollapsibleTrigger>
      </h2>
      <CollapsibleContent className="panel-content">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function Editor({
  initial,
  parts,
}: {
  initial: BrandConfig;
  parts: ReturnType<typeof configParts>;
}) {
  const studio = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const columns = studio.current;
    if (!columns) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const column = entry.target;
        if (column instanceof HTMLElement) {
          column.style.setProperty(
            "--column-height",
            entry.borderBoxSize[0].blockSize + "px",
          );
        }
      }
    });
    for (const column of columns.children)
      observer.observe(column, { box: "border-box" });
    return () => observer.disconnect();
  }, []);
  const [history, setHistory] = useState([initial]);
  const [position, seek] = useState(0);
  const brand = history[position];
  const [mode, setMode] = useState<Mode>(
    initial.theme.default === "dark" ? "dark" : "light",
  );
  const [original, compare] = useState(false);
  const {
    theme,
    colors: { palette },
  } = brand;
  const scheme = theme[mode];
  const options = [
    "black",
    "white",
    ...palette.flatMap((f) => shadeSteps.map((step) => f.id + "-" + step)),
  ];
  const [selected, select] = useState(() =>
    Math.max(0, options.indexOf(scheme.primary) - 2),
  );
  const [draft, setDraft] = useState<string | null>(null);
  const family = palette[Math.floor(selected / shadeSteps.length)];
  const step = shadeSteps[selected % shadeSteps.length];
  const ratio = contrastRatio(
    resolveColor(brand, scheme.primary).value,
    resolveColor(brand, scheme.primaryForeground).value,
  );
  function move(index: number) {
    setDraft(null);
    compare(false);
    seek(index);
  }
  function update(next: BrandConfig) {
    const states = [...history.slice(0, position + 1), next].slice(-100);
    setHistory(states);
    move(states.length - 1);
  }
  useEffect(() => {
    if (initial.theme.default === "system")
      setMode(
        matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
      );
  }, [initial]);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  function changeShade(value: string) {
    update({
      ...brand,
      colors: {
        ...brand.colors,
        palette: palette.map((item) =>
          item === family
            ? {
                ...item,
                shades: { ...item.shades, [step]: { space: "hex", value } },
              }
            : item,
        ),
      },
    });
  }
  return (
    <>
      <style>{brandStyleSheet(original ? initial : brand)}</style>
      <header className="chrome row">
        <strong>
          <SlidersHorizontal size={17} />
          Theme editor
        </strong>
        <div className="actions">
          <Button
            variant="ghost"
            title="Undo"
            aria-label="Undo"
            disabled={!position}
            onClick={() => move(position - 1)}>
            <Undo2 size={16} />
          </Button>
          <Button
            variant="ghost"
            title="Redo"
            aria-label="Redo"
            disabled={position === history.length - 1}
            onClick={() => move(position + 1)}>
            <Redo2 size={16} />
          </Button>
          <Button
            variant="ghost"
            aria-pressed={original}
            disabled={brand === initial}
            onClick={() => compare(!original)}>
            {original ? "Show edits" : "Original"}
          </Button>
          <Export brand={brand} parts={parts} />
        </div>
      </header>
      <div className="studio" ref={studio}>
        <Exhibits name={initial.meta.name} />
        <aside className="chrome">
          <div className="panel-settings">
            <div className="row">
              <strong>{initial.meta.name}</strong>
              <Button
                variant="ghost"
                disabled={brand === initial}
                onClick={() => update(initial)}>
                <RotateCcw size={14} />
                Reset
              </Button>
            </div>
            <ToggleGroup
              aria-label="Preview mode"
              className="modes"
              value={[mode]}
              onValueChange={([next]) => {
                if (next === "light" || next === "dark") setMode(next);
              }}>
              {(["light", "dark"] as const).map((m) => (
                <ToggleGroupItem key={m} value={m}>
                  {m === "dark" ? <Moon size={15} /> : <Sun size={15} />}
                  {m}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <div className="row">
              Site default
              <Choice
                label="Site default"
                options={["system", "light", "dark"] as const}
                value={theme.default}
                onChange={(value) =>
                  update({ ...brand, theme: { ...theme, default: value } })
                }
              />
            </div>
          </div>
          {family && (
            <PanelSection
              defaultOpen
              title={
                <>
                  Palette <small>Both modes</small>
                </>
              }>
              {palette.map((f, i) => (
                <div key={f.id}>
                  <div>{f.name}</div>
                  <div className="ramp">
                    {shadeSteps.map((s, j) => {
                      const id = f.id + "-" + s;
                      return (
                        <Button
                          variant="ghost"
                          key={s}
                          title={id}
                          aria-label={id}
                          aria-pressed={family === f && s === step}
                          style={{
                            background: resolveColor(brand, id).css,
                          }}
                          onClick={() => {
                            setDraft(null);
                            select(i * shadeSteps.length + j);
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="row picker">
                {family.id}-{step}
                <Input
                  type="text"
                  aria-label="Hex value"
                  spellCheck={false}
                  value={draft ?? colorToHex(family.shades[step])}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#?[a-f0-9]{6}$/i.test(value))
                      changeShade("#" + value.replace("#", ""));
                    else setDraft(value);
                  }}
                  onFocus={(e) => e.target.select()}
                  onBlur={() => setDraft(null)}
                />
                <input
                  type="color"
                  aria-label="Edit shade"
                  value={colorToHex(family.shades[step])}
                  onChange={(e) => changeShade(e.target.value)}
                />
              </div>
            </PanelSection>
          )}
          {groups.map((group) => (
            <PanelSection
              key={group}
              title={group}
              defaultOpen={group === "Buttons"}>
              {group === "Buttons" && (
                <div className="score">
                  Primary contrast · {ratio.toFixed(2)}:1 ·{" "}
                  {contrastGrade(ratio)}
                </div>
              )}
              {schemeRoles
                .filter((role) => groupFor(role) === group)
                .map((role) => (
                  <div key={role} className="row role">
                    <i
                      style={{
                        background: resolveColor(brand, scheme[role]).css,
                      }}
                    />
                    {role.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}
                    <Choice
                      label={role}
                      options={options}
                      value={scheme[role]}
                      swatch={(id) => resolveColor(brand, id).css}
                      onChange={(value) =>
                        update({
                          ...brand,
                          theme: {
                            ...theme,
                            [mode]: { ...scheme, [role]: value },
                          },
                        })
                      }
                    />
                  </div>
                ))}
            </PanelSection>
          ))}
        </aside>
      </div>
    </>
  );
}
