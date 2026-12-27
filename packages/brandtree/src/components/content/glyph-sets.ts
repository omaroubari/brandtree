import type { UIStrings } from "../../core/i18n-ui";

export interface GlyphSet {
  label: string;
  chars: string;
  /** Base direction of the specimen, independent of its label. */
  dir?: "ltr" | "rtl" | "auto";
  /** BCP 47 language tag for the specimen. */
  lang?: string;
}

export interface GlyphsProps {
  ui: UIStrings;
  dir: "ltr" | "rtl";
  font?: "display" | "text";
  weight?: number;
  sets?: GlyphSet[];
  class?: string;
}

interface DefaultGlyphSet extends GlyphSet {
  /** Only known, built-in isolated characters are displayed in cells. */
  rows: string[];
  numerals?: boolean;
}

export function defaultGlyphSets(
  ui: UIStrings,
  dir: GlyphsProps["dir"],
): DefaultGlyphSet[] {
  const { letters, lowercase, numerals, punctuation, uppercase } =
    ui.typography;
  const latinNumerals = "0123456789";
  const arabicNumerals = "٠١٢٣٤٥٦٧٨٩";
  const arabicLetters = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
  const capitalLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const smallLetters = "abcdefghijklmnopqrstuvwxyz";
  const latinPunctuation = ".,;:!?‘’“”()[]{}/\\&@#%*+−=";
  const arabicPunctuation = "،؛؟.!:()[]{}«»/\\&@#٪%*+−=";

  return dir === "rtl"
    ? [
        {
          label: letters,
          chars: arabicLetters,
          rows: [arabicLetters],
          lang: "ar",
        },
        {
          label: numerals,
          chars: `${arabicNumerals} ${latinNumerals}`,
          rows: [arabicNumerals, latinNumerals],
          numerals: true,
        },
        {
          label: punctuation,
          chars: arabicPunctuation,
          rows: [arabicPunctuation],
        },
      ]
    : [
        { label: uppercase, chars: capitalLetters, rows: [capitalLetters] },
        { label: lowercase, chars: smallLetters, rows: [smallLetters] },
        {
          label: numerals,
          chars: latinNumerals,
          rows: [latinNumerals],
          numerals: true,
        },
        {
          label: punctuation,
          chars: latinPunctuation,
          rows: [latinPunctuation],
        },
      ];
}
