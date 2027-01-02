import { Button } from "brandtree/components/ui/button.tsx";
import { Textarea } from "brandtree/components/ui/textarea.tsx";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "brandtree/components/ui/dialog.tsx";
import { useRef, useState } from "react";
import { CheckIcon } from "@phosphor-icons/react/Check";
import { CopyIcon } from "@phosphor-icons/react/Copy";
import { DownloadSimpleIcon } from "@phosphor-icons/react/DownloadSimple";
import { FileCodeIcon } from "@phosphor-icons/react/FileCode";
import { XIcon } from "@phosphor-icons/react/X";
import {
  atPath,
  editedSource,
  hasChanges,
  pathLabel,
  sectionPaths,
  type Config,
  type Parts,
  type Field,
} from "./config";
import Choice from "./Choice";
import "./export.css";

function download(source: string, filename: string) {
  const url = URL.createObjectURL(
    new Blob([source], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Props = { config: Config; parts: Parts; changes: Field[] };

export default function Export(props: Props) {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="solid" />}>
        <DownloadSimpleIcon size={15} />
        Export
      </DialogTrigger>
      <DialogContent
        className="chrome export-dialog sm:max-w-lg"
        closeIcon={<XIcon />}>
        <ExportContent {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ExportContent({ config, parts, changes }: Props) {
  const code = useRef<HTMLTextAreaElement>(null);
  const [field, select] = useState("");
  const [status, setStatus] = useState("");
  const paths = sectionPaths(config).flatMap((path) =>
    path[1] === "colors"
      ? [
          [...path, "palette"],
          [...path, "swatches"],
        ]
      : [path],
  );
  const modified = paths.filter((path) => hasChanges(changes, path));
  const selected = paths.find((path) => pathLabel(path) === field) ??
    modified[0] ?? ["brand", "theme"];
  const snippet = JSON.stringify(atPath(config, selected), null, 2);
  const source = editedSource(parts, changes);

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
    <>
      <DialogTitle>Export config</DialogTitle>
      {source !== null ? (
        <>
          <DialogDescription>
            Download a copy with your edits. Your project files stay untouched.
          </DialogDescription>
          <Button
            variant="ghost"
            className="solid export-download"
            onClick={() => download(source, parts.filename)}>
            <FileCodeIcon size={16} />
            Download {parts.filename}
            <DownloadSimpleIcon size={15} />
          </Button>
        </>
      ) : (
        <DialogDescription>
          Some edited settings are computed. Copy each changed section into the
          source where you define it.
        </DialogDescription>
      )}
      {modified.length > 0 && (
        <p>Changed sections · {modified.map(pathLabel).join(", ")}</p>
      )}
      <div className="export-line">
        <Choice
          label="Config field"
          options={paths.map(pathLabel)}
          value={pathLabel(selected)}
          onChange={(value) => {
            select(value);
            setStatus("");
          }}
        />
        <Button variant="ghost" onClick={copy}>
          {status === "Copied" ? (
            <CheckIcon size={14} />
          ) : (
            <CopyIcon size={14} />
          )}
          Copy value
        </Button>
      </div>
      <Textarea
        ref={code}
        key={field}
        wrap="off"
        spellCheck={false}
        readOnly
        aria-label={pathLabel(selected) + " value"}
        value={snippet}
        onFocus={(e) => e.target.select()}
      />
      <output>{status}</output>
    </>
  );
}
