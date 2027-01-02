import { type ReactNode, useId } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/CaretDown";
import { InfoIcon } from "@phosphor-icons/react/Info";
import type { Icon } from "@phosphor-icons/react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "brandtree/components/ui/collapsible.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "brandtree/components/ui/tooltip.tsx";
import "./panel-section.css";

type PanelSectionProps = {
  title: string;
  description?: ReactNode;
  preview?: ReactNode;
  tooltip?: string;
  icon?: Icon;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modified?: boolean;
  action?: ReactNode;
  children: ReactNode;
};

export default function PanelSection({
  title,
  description,
  preview,
  tooltip,
  icon: SectionIcon,
  defaultOpen,
  open,
  onOpenChange,
  modified,
  action,
  children,
}: PanelSectionProps) {
  const descriptionId = useId();
  return (
    <Collapsible
      className="panel-section"
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}>
      <div className="panel-heading">
        <h2>
          <CollapsibleTrigger
            aria-label={title}
            aria-describedby={description ? descriptionId : undefined}>
            {SectionIcon && (
              <SectionIcon
                className="section-icon"
                size={16}
                aria-hidden="true"
              />
            )}
            <span className="panel-label">
              <span>{title}</span>
              {modified && <i className="modified" aria-label="Modified" />}
              {description && <small id={descriptionId}>{description}</small>}
            </span>
            <CaretDownIcon className="disclosure" aria-hidden="true" />
            {preview}
          </CollapsibleTrigger>
        </h2>
        {action}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger
              aria-label={`About ${title}`}
              aria-description={tooltip}
              delay={300}>
              <InfoIcon size={14} aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent
              role="tooltip"
              className="panel-tooltip"
              align="end">
              {tooltip}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <CollapsibleContent>
        <div className="panel-content">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
