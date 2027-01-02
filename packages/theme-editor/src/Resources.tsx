import { AtIcon } from "@phosphor-icons/react/At";
import { FileArrowDownIcon } from "@phosphor-icons/react/FileArrowDown";
import { MapPinIcon } from "@phosphor-icons/react/MapPin";
import type { Controls } from "./Editor";
import { FieldControl, FieldGroup } from "./Fields";
import PanelSection from "./PanelSection";
import { configKeys, hasChanges } from "./config";
import "./resources.css";

export function Contact({ controls }: { controls: Controls }) {
  const { address, socials, ...details } = controls.config.brand.contact;
  const path = ["brand", "contact"];
  const hasDetails = configKeys(details).length > 0;
  if (!hasDetails && !address?.length && !socials?.length)
    return <small>No contact details configured</small>;
  return (
    <div className="resource-fields">
      {hasDetails && (
        <FieldGroup controls={controls} path={path} value={details} />
      )}
      {address && address.length > 0 && (
        <PanelSection
          title="Address"
          icon={MapPinIcon}
          description={address.join(", ")}
          modified={hasChanges(controls.changes, [...path, "address"])}>
          {address.map((line, index) => (
            <FieldControl
              key={index}
              controls={controls}
              path={[...path, "address", index]}
              label={`Line ${index + 1}`}
              stacked={false}
              value={line}
            />
          ))}
        </PanelSection>
      )}
      {socials && socials.length > 0 && (
        <fieldset className="resource-accounts">
          <legend>
            Social accounts <small>{socials.length}</small>
          </legend>
          {socials.map(({ url, ...account }, index) => {
            const accountPath = [...path, "socials", index];
            return (
              <PanelSection
                key={account.id}
                title={account.label || account.id || `Account ${index + 1}`}
                icon={AtIcon}
                description={account.handle || url}
                defaultOpen={socials.length === 1}
                modified={hasChanges(controls.changes, accountPath)}>
                <FieldGroup
                  controls={controls}
                  path={accountPath}
                  value={account}
                />
                <FieldControl
                  controls={controls}
                  path={[...accountPath, "url"]}
                  label="Profile URL"
                  value={url}
                />
              </PanelSection>
            );
          })}
        </fieldset>
      )}
    </div>
  );
}

export function Downloads({ controls }: { controls: Controls }) {
  const { downloads } = controls.config.brand;
  if (!downloads?.length) return <small>No downloads configured</small>;
  return (
    <div className="resource-fields">
      {downloads.map(({ id, label, href, ...details }, index) => {
        const path = ["brand", "downloads", index];
        const metadata = [details.format, details.size]
          .filter(Boolean)
          .join(" · ");
        return (
          <PanelSection
            key={id}
            title={label || id || `File ${index + 1}`}
            icon={FileArrowDownIcon}
            description={metadata || href}
            defaultOpen={downloads.length === 1}
            modified={hasChanges(controls.changes, path)}>
            <FieldGroup controls={controls} path={path} value={{ id, label }} />
            <FieldControl
              controls={controls}
              path={[...path, "href"]}
              label="File path or URL"
              value={href}
            />
            {configKeys(details).length > 0 && (
              <FieldGroup controls={controls} path={path} value={details} />
            )}
          </PanelSection>
        );
      })}
    </div>
  );
}
