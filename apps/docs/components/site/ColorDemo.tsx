import { useEffect, useState, type CSSProperties } from "react";
import { contrastGrade, contrastRatio } from "brandtree/brand/tokens";
import styles from "./ColorDemo.module.css";

interface Props {
  presets: Record<string, string> & { Blue: string };
  black: string;
  white: string;
  logo: string;
  logoAlt: string;
}

const grades = {
  AAA: "AAA · Body text",
  AA: "AA · Body text",
  "AA Large": "AA · Large text only",
  Fail: "Fails AA",
};

function ratio(foreground: string, background: string) {
  return contrastRatio(
    { space: "hex", value: foreground },
    { space: "hex", value: background },
  );
}

export default function ColorDemo({
  presets,
  black,
  white,
  logo,
  logoAlt,
}: Props) {
  const [color, setColor] = useState(presets.Blue);
  // Keep unfinished hex input out of the CSS and the contrast calculations.
  const [draft, setDraft] = useState<string | null>(null);
  const light = ratio(white, color);
  const dark = ratio(black, color);
  const [feedback, setFeedback] = useState<{
    name: string;
    hex: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 1600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy(name: string, hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setFeedback({ name, hex, message: "Copied!" });
    } catch {
      setFeedback({ name, hex, message: "Copy failed" });
    }
  }

  function select(value: string) {
    setColor(value.toUpperCase());
    setDraft(null);
  }

  return (
    <div
      className={styles.demo}
      style={
        {
          "--demo-brand": color,
          "--demo-black": black,
          "--demo-white": white,
          "--demo-logo": 'url("' + logo + '")',
        } as CSSProperties
      }>
      <div className={styles.configuration}>
        <h2 id="example-title" className="text-lg font-medium tracking-tight">
          Change one color. See where it goes.
        </h2>
        <div className={styles.controls}>
          <div className={styles.row}>
            <code>brandtree.config.ts</code>
            <button type="button" onClick={() => select(presets.Blue)}>
              ↺ Reset
            </button>
          </div>
          <div className={styles.selector}>
            <label className={styles.field}>
              <span>Brand 600</span>
              <input
                type="text"
                aria-label="Brand color hex value"
                spellCheck={false}
                maxLength={7}
                value={draft ?? color}
                onChange={(event) => {
                  const value = event.target.value;
                  if (/^#?[0-9a-f]{6}$/i.test(value)) {
                    select("#" + value.replace(/^#/, ""));
                  } else {
                    setDraft(value);
                  }
                }}
                onBlur={() => setDraft(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === "Escape")
                    event.currentTarget.blur();
                }}
              />
            </label>
            <div
              className={styles.options}
              role="group"
              aria-label="Brand color">
              {Object.entries(presets).map(([name, hex]) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  title={name + " " + hex}
                  aria-pressed={color === hex}
                  style={{ background: hex }}
                  onClick={() => select(hex)}
                />
              ))}
              <label title="Choose a custom color">
                <span aria-hidden="true">+</span>
                <input
                  type="color"
                  aria-label="Custom brand color"
                  value={color}
                  onChange={(event) => select(event.target.value)}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.exhibits}>
        <p className="text-muted-foreground max-w-120 text-base">
          Pick a brand color to see how one setting updates the palette, logo
          colorways and contrast scores together.
        </p>
        <div className={styles.row}>
          <h3>Color palette</h3>
          <code>&lt;ColorPalette /&gt;</code>
        </div>
        <div className={styles.palette}>
          {[
            { name: "Brand", hex: color, ink: light >= dark ? white : black },
            { name: "Black", hex: black, ink: white },
            { name: "White", hex: white, ink: black },
          ].map(({ name, hex, ink }) => (
            <button
              key={name}
              type="button"
              aria-label={`Copy ${name} ${hex}`}
              style={{ background: hex, color: ink }}
              onClick={() => copy(name, hex)}>
              {name}
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5">
                <rect x="7" y="7" width="10" height="10" rx="2" />
                <path d="M12 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1" />
              </svg>
              <code>{hex}</code>
              <span role="status">
                {feedback?.name === name &&
                  feedback.hex === hex &&
                  feedback.message}
              </span>
            </button>
          ))}
        </div>

        <div className={styles.row}>
          <h3>Logo colorways</h3>
          <code>&lt;LogoColorways /&gt;</code>
        </div>
        <div className={styles.logos}>
          <div
            role="img"
            aria-label={logoAlt + " in white on the brand color"}
          />
          <div
            role="img"
            aria-label={logoAlt + " in the brand color on white"}
          />
        </div>

        <div className={styles.row}>
          <h3>Contrast matrix</h3>
          <code>&lt;ContrastMatrix /&gt;</code>
        </div>
        <div className={styles.checks} aria-live="polite" aria-atomic="true">
          {[
            { name: "White", ink: white, score: light },
            { name: "Black", ink: black, score: dark },
          ].map(({ name, ink, score }) => (
            <div className={styles.result} key={name}>
              <span aria-hidden="true" style={{ color: ink }}>
                Aa
              </span>
              <div>
                <strong>{score.toFixed(2)}:1</strong>
                <p>{name} on brand</p>
                <small>{grades[contrastGrade(score)]}</small>
              </div>
            </div>
          ))}
        </div>
        <p className={styles.note}>
          This demo updates instantly. On your site, edit the shade in your
          config and rebuild to update every reference.
        </p>
      </div>
    </div>
  );
}
