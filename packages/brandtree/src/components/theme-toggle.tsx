"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import {
  type ComponentPropsWithoutRef,
  useId,
  useSyncExternalStore,
} from "react";
import type { UIStrings } from "../core/i18n-ui";
import "./theme-toggle.css";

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

interface ThemeToggleProps extends Omit<
  ComponentPropsWithoutRef<"fieldset">,
  "children"
> {
  labels: UIStrings["theme"];
  "data-slot"?: string;
}

export function ThemeToggle({ labels, ...attrs }: ThemeToggleProps) {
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
      data-slot="theme-toggle"
      {...attrs}
      data-preference={preference}>
      <span data-slot="theme-toggle-indicator" aria-hidden="true" />
      {options.map(([value, Icon]) => (
        <label
          data-slot="theme-toggle-option"
          data-value={value}
          data-active={preference === value ? "" : undefined}
          key={value}
          title={labels[value]}>
          <input
            aria-label={labels[value]}
            data-slot="theme-toggle-input"
            type="radio"
            name={name}
            value={value}
            checked={preference === value}
            onChange={() => selectTheme(value)}
          />
          <Icon data-slot="theme-toggle-icon" size={14} aria-hidden="true" />
        </label>
      ))}
    </fieldset>
  );
}

export default ThemeToggle;
