import { Interactive } from "remotion";
import { ContextTooltipInner } from "./ContextTooltipCard";

export const ContextTooltip = Interactive.create({
  Component: ContextTooltipInner,
  layout: "none",
  schema: {
    ...Interactive.backgroundSchema,
    ...Interactive.borderSchema,
    ...Interactive.borderRadiusSchema,
    title: { type: "string", default: "Context window", description: "Title" },
    status: { type: "string", default: "Nearly full", description: "Status" },
    message: { type: "string", default: "", description: "Explanation" },
    "style.width": {
      type: "number",
      hiddenFromList: false,
      default: 380,
      min: 280,
      description: "Width",
    },
  },
});
