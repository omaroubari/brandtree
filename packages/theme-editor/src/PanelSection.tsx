import { type ReactNode, useId } from "react";
import { ChevronDown, Info } from "lucide-react";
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
  defaultOpen?: boolean;
  children: ReactNode;
};

export default function PanelSection({
  title,
  description,
  tooltip,
  defaultOpen = false,
  children,
}: PanelSectionProps) {
  const descriptionId = useId();
  return (
    <Collapsible className="panel-section" defaultOpen={defaultOpen}>
      <div className="panel-heading">
        <h2>
          <CollapsibleTrigger
            aria-label={title}
            aria-describedby={description ? descriptionId : undefined}>
            <span className="panel-label">
              {title}
              {description && <small id={descriptionId}>{description}</small>}
            </span>
            <ChevronDown aria-hidden="true" />
          </CollapsibleTrigger>
        </h2>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger
              aria-label={`About ${title}`}
              aria-description={tooltip}
              delay={300}>
              <Info size={14} aria-hidden="true" />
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
