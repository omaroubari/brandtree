import { Button } from "brandtree/components/ui/button.tsx";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "brandtree/components/ui/toggle-group.tsx";
import { Textarea } from "brandtree/components/ui/textarea.tsx";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "brandtree/components/ui/dialog.tsx";
import { useRef, useState } from "react";
import { Check, Copy, Download, FileCode2 } from "lucide-react";
import type { BrandConfig } from "brandtree/brand";
import type { configParts } from "./source";
import "./export.css";

type Parts = ReturnType<typeof configParts>;

function download(brand: BrandConfig, parts: NonNullable<Parts>) {
  let source = parts.source;
  // Work backwards so changing one value never shifts the remaining offsets.
  for (const { path, original, start, end } of parts.edits) {
    const value = path.reduce<unknown>(
      (obj, key) => (obj as Record<string, unknown>)[key],
      brand,
    );
    const next = JSON.stringify(value);
    if (next !== original)
      source = source.slice(0, start) + next + source.slice(end);
  }
  const url = URL.createObjectURL(
    new Blob([source], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "brandtree.config.ts";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Export({
  brand,
  parts,
}: {
  brand: BrandConfig;
  parts: Parts;
}) {
  const code = useRef<HTMLTextAreaElement>(null);
  const [field, select] = useState<"theme" | "palette">("theme");
  const [status, setStatus] = useState("");
  const snippet = JSON.stringify(
    field === "theme" ? brand.theme : brand.colors.palette,
    null,
    2,
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setStatus("Copied");
    } catch {
      code.current?.focus();
      code.current?.select();
      setStatus("Text selected. Use your keyboard to copy.");
    }
  }
  return (
    <Dialog onOpenChange={() => setStatus("")}>
      <DialogTrigger render={<Button className="solid" />}>
        <Download size={15} />
        Export
      </DialogTrigger>
      <DialogContent className="chrome export-dialog sm:max-w-lg">
        <DialogTitle>Export theme</DialogTitle>
        {parts ? (
          <>
            <DialogDescription>
              Download your config with both modes and the shared palette. Your
              project files stay untouched.
            </DialogDescription>
            <Button
              variant="ghost"
              className="solid export-download"
              onClick={() => download(brand, parts)}>
              <FileCode2 size={16} />
              Download brandtree.config.ts
              <Download size={15} />
            </Button>
          </>
        ) : (
          <DialogDescription>
            This config uses computed values. Copy each field into the source
            where you define it.
          </DialogDescription>
        )}
        <div className="export-line">
          <ToggleGroup
            className="export-options"
            aria-label="Config field"
            value={[field]}
            onValueChange={([next]) => {
              if (next === "theme" || next === "palette") {
                select(next);
                setStatus("");
              }
            }}>
            <ToggleGroupItem value="theme">Theme</ToggleGroupItem>
            <ToggleGroupItem value="palette">Palette</ToggleGroupItem>
          </ToggleGroup>
          <Button variant="ghost" onClick={copy}>
            {status === "Copied" ? <Check size={14} /> : <Copy size={14} />}Copy
            value
          </Button>
        </div>
        <p>
          Replace the value of{" "}
          <code>brand.{field === "theme" ? "theme" : "colors.palette"}</code>
        </p>
        <Textarea
          ref={code}
          key={field}
          wrap="off"
          spellCheck={false}
          readOnly
          aria-label={field + " value"}
          value={snippet}
          onFocus={(e) => e.target.select()}
        />
        <output>{status}</output>
      </DialogContent>
    </Dialog>
  );
}
