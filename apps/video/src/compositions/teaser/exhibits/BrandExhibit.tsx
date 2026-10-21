import { useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import type { Beat } from "../timeline";
import { HandoffExhibit } from "./HandoffExhibit";
import { VersionsExhibit } from "./VersionsExhibit";
import { PdfContextExhibit } from "./PdfContextExhibit";
import { Guidelines } from "./Guidelines";
import { AgentDataExhibit } from "./AgentDataExhibit";

export function BrandExhibit({
  beat,
  brand,
}: {
  beat: Beat;
  brand: VideoBrand;
}) {
  const frame = useCurrentFrame() - beat.from;
  switch (beat.id) {
    case "handoff":
      return <HandoffExhibit brand={brand} frame={frame} />;
    case "versions":
      return <VersionsExhibit brand={brand} frame={frame} />;
    case "pdf":
      return <PdfContextExhibit brand={brand} frame={frame} />;
    case "structure":
      return <Guidelines brand={brand} />;
    case "sharing":
      return <Guidelines brand={brand} share />;
    case "agents":
      return <AgentDataExhibit brand={brand} />;
    default:
      return null;
  }
}
