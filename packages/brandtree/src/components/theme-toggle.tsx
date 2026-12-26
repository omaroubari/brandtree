"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useId, useSyncExternalStore } from "react";
import type { UIStrings } from "../core/i18n-ui";

const options = [
  ["light", Sun],
  ["system", Monitor],
  ["dark", Moon],
] as const;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function selectTheme(value: (typeof options)[number][0]) {
  document.documentElement.dataset.theme = value;
  try {
    localStorage.setItem("theme", value);
  } catch {
    // The selection still applies to this page when storage is blocked.
  }
}

export function ThemeToggle({ labels }: { labels: UIStrings["theme"] }) {
  const name = useId();
  const preference = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme,
    () => undefined,
  );
  if (!preference) return null;

  return (
    <fieldset
      aria-label={labels.switchTo}
      className="group/theme ring-muted relative flex w-fit self-start rounded-full bg-transparent px-[5px] py-0.5 ring-1 ring-inset">
      {/* The 34px thumb moves one 28px slot per step, extending 3px past each edge. */}
      <span
        aria-hidden="true"
        className={`bg-muted ring-ring absolute start-0.5 top-0.5 h-7 w-[34px] rounded-full group-has-[:focus-visible]/theme:ring-2 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${
          preference === options[2][0]
            ? "translate-x-14 rtl:-translate-x-14"
            : preference === options[1][0]
              ? "translate-x-7 rtl:-translate-x-7"
              : ""
        }`}
      />
      {options.map(([value, Icon]) => (
        <label
          key={value}
          title={labels[value]}
          className="relative cursor-pointer">
          <input
            aria-label={labels[value]}
            className="sr-only"
            type="radio"
            name={name}
            value={value}
            checked={preference === value}
            onChange={() => selectTheme(value)}
          />
          <span className="text-muted-foreground flex size-7 items-center justify-center">
            <Icon size={14} aria-hidden="true" />
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default ThemeToggle;
