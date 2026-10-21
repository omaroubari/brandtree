/** Fixed third-party UI appearance sampled from the supplied Drive reference.
 * These colours describe Google Drive chrome, independently of the client brand.
 */
export const driveReference = {
  background: "#f8fafd",
  surface: "#ffffff",
  ink: "#1f1f1f",
  secondary: "#444746",
  border: "#c7c7c7",
  outline: "#808381",
  selected: "#c2e7ff",
  selectedInk: "#004a77",
  gemini: "#d3e3fd",
  geminiInk: "#0b47a9",
  folders: [
    { name: "01_Logos", modified: "20 Sept" },
    { name: "02_Fonts", modified: "1 Oct" },
    { name: "03_Images", modified: "1 Oct" },
    { name: "Guidelines", modified: "1 Oct" },
    { name: "On Boarding File", modified: "1 Oct" },
    { name: "Source files", modified: "1 Oct" },
  ],
} as const;
