import { Interactive } from "remotion";
import { KineticType } from "./KineticType";
import { DriveFolderInner } from "./exhibits/FileHandoffExhibit";
import { PdfCard } from "./exhibits/PdfCard";
import { PromptComposerInner } from "./exhibits/PromptComposerExhibit";

/** Animation wrappers own choreography; these bounded units own Studio edits. */
export const Caption = Interactive.create({
  Component: KineticType,
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    text: { type: "string", default: "", description: "Caption" },
    staggerFrames: {
      type: "number",
      hiddenFromList: false,
      default: 4,
      min: 0,
      step: 1,
      description: "Word stagger (frames)",
      keyframable: false,
    },
    enterFrames: {
      type: "number",
      hiddenFromList: false,
      default: 16,
      min: 1,
      step: 1,
      description: "Word entrance (frames)",
      keyframable: false,
    },
  },
});

export const GuidelinesPdf = Interactive.create({
  Component: PdfCard,
  layout: "none",
  schema: {
    title: {
      type: "string",
      default: "Brand\nGuidelines",
      description: "Cover title",
    },
    borderRadius: {
      type: "number",
      hiddenFromList: false,
      default: 12,
      min: 0,
      description: "Page corners",
    },
  },
});

export const DriveFolder = Interactive.create({
  Component: DriveFolderInner,
  layout: "none",
  schema: {
    entranceProgress: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Drive entrance",
      hiddenFromList: false,
    },
    jumpProgress: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Drive jump",
      hiddenFromList: false,
    },
    frame: {
      type: "number",
      default: 0,
      description: "Search clock",
      hiddenFromList: false,
    },
    folderLabel: {
      type: "string",
      default: "Handover Files",
      description: "Folder label",
    },
    width: {
      type: "number",
      hiddenFromList: false,
      default: 680,
      min: 600,
      max: 1200,
      description: "Width",
    },
  },
});

export const PromptComposer = Interactive.create({
  Component: PromptComposerInner,
  layout: "none",
  schema: {
    expansionProgress: {
      type: "number",
      default: 0,
      description: "Composer expansion",
      hiddenFromList: false,
    },
    attachmentProgress: {
      type: "number",
      default: 0,
      description: "Attachment and context fill",
      hiddenFromList: false,
    },
    attachmentScale: {
      type: "number",
      default: 0,
      description: "Attachment scale",
      hiddenFromList: false,
    },
    typingProgress: {
      type: "number",
      default: 0,
      description: "Prompt typing",
      hiddenFromList: false,
    },
    cursorProgress: {
      type: "number",
      default: 0,
      description: "Cursor approach",
      hiddenFromList: false,
    },
    tooltipProgress: {
      type: "number",
      default: 0,
      description: "Tooltip entrance",
      hiddenFromList: false,
    },
    prompt: { type: "string", default: "", description: "Prompt" },
    modelLabel: {
      type: "string",
      default: "GPT 6.1 Sol Medium",
      description: "Model label",
    },
    borderRadius: {
      type: "number",
      hiddenFromList: false,
      default: 32,
      min: 0,
      description: "Composer corners",
    },
  },
});
