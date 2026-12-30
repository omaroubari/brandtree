import { type ReactNode, useId } from "react";
import { CaretDownIcon, InfoIcon, type Icon } from "@phosphor-icons/react";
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
  description?: string;
  tooltip?: string;
  icon?: Icon;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modified?: boolean;
  swatch?: string;
  children: ReactNode;
};

export default function PanelSection({
  title,
  description,
  tooltip,
  icon: SectionIcon,
  open,
  onOpenChange,
  modified,
  swatch,
  children,
}: PanelSectionProps) {
  const descriptionId = useId();
  return (
    <Collapsible
      className="panel-section"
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
            {swatch && <i className="swatch" style={{ background: swatch }} />}
            <span className="panel-label">
              <span>{title}</span>
              {modified && <i className="modified" aria-label="Modified" />}
              {description && <small id={descriptionId}>{description}</small>}
            </span>
            <CaretDownIcon className="disclosure" aria-hidden="true" />
          </CollapsibleTrigger>
        </h2>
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
