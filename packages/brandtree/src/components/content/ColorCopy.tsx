import * as React from "react";

import { Toaster, toast } from "../ui/toast";
import type { UIStrings } from "../../core/i18n-ui";

export interface ColorCopyLabels {
  close: UIStrings["nav"]["close"];
  copied: UIStrings["actions"]["copied"];
  copyFailed: UIStrings["actions"]["copyFailed"];
  colorCopied: UIStrings["color"]["copied"];
}

async function copyToClipboard(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Clipboard API access can be unavailable on non-secure local contexts.
    const fallback = document.createElement("textarea");
    fallback.value = value;
    fallback.setAttribute("readonly", "");
    fallback.style.position = "fixed";
    fallback.style.opacity = "0";
    document.body.append(fallback);
    fallback.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      // Keep the failure toast below rather than throwing from the click.
    }
    fallback.remove();
    return copied;
  }
}

export default function ColorCopy({ labels }: { labels: ColorCopyLabels }) {
  const { close, copied, copyFailed, colorCopied } = labels;

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLButtonElement>(
        "button[data-copy-color]",
      );
      const value = target?.dataset.copyColor;
      if (!value) return;

      void copyToClipboard(value).then((didCopy) => {
        toast.add({
          id: "color-copy",
          title: didCopy ? colorCopied : copyFailed,
          description: didCopy
            ? `${value} ${copied.toLowerCase()}.`
            : `${copyFailed}: ${value}`,
          type: didCopy ? "success" : "error",
          timeout: 1800,
        });
      });
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [copied, copyFailed, colorCopied]);

  return <Toaster closeLabel={close} />;
}
