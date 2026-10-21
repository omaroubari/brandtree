# Reusable video brand assets

The brand specimens receive a `VideoBrand` through the required `brand` prop and
provide their own brand styling. They can be used outside `AssetOrbit` and do not
need a surrounding `Canvas`. Load the brand's fonts once at the composition root
using `useBrandFonts`, as `Teaser` does.

```tsx
import { LogoAsset, TypographyAsset, PdfAsset } from "./components/brand-assets";

<LogoAsset brand={brand} width={300} height={140} rotation={-6} variant="dark" />
<TypographyAsset
  brand={brand}
  width={240}
  height={180}
  text="Ag"
  fontSize={88}
  label="Display type"
/>
<PdfAsset brand={brand} width={220} height={280} fileName="guidelines-v2.pdf" />
```

Brand specimens accept `width`, `height`, `rotation` (degrees), `padding`,
`borderRadius`, `className`, and `style`. Numeric dimensions use pixels; CSS sizes
such as `"100%"` also work when the parent has dimensions. Each component has
default dimensions for standalone use. `style` applies to the outer wrapper and
can control positioning, opacity, and transforms.

| Component         | Content controls                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `LogoAsset`       | `variant`: `"light"` or `"dark"`                                                                     |
| `MarkAsset`       | Uses the configured brand mark                                                                       |
| `SwatchAsset`     | `swatchIndex`: zero-based index into `brand.swatches`; missing entries fall back to the brand accent |
| `PaletteAsset`    | `swatchCount`: number of configured swatches to show                                                 |
| `TypographyAsset` | `text`, `fontSize`, `label`, `labelSize`                                                             |
| `VoiceAsset`      | `text`: plain-text voice excerpt passed by the caller                                                |
| `LayoutAsset`     | Schematic grid, margins and gutters; no claimed brand measurements                                   |
| `MoodboardAsset`  | `images`: local public paths and alt text; displays up to four images                                |
| `ImageAsset`      | `image`: one local public path and alt text; preserves the photo’s natural aspect ratio              |
| `PdfAsset`        | `title`, `fileName`, `logoHeight`, `swatchCount`                                                     |

`ImageAsset` needs no `brand` prop. It accepts `width`, `rotation`, `borderRadius`,
`className`, and `style`; its height follows the image’s intrinsic proportions.

Assets contain no animation. Position and animate them in their parent scene.
`AssetOrbit` demonstrates this: it passes dimensions and orbital position,
perspective scale, and tilt directly to each asset's root element.

The handoff orbit uses eleven widgets: logo, mark, two individual swatches, type,
voice, layout, and four individual photos, interleaved around the orbit.
Voice copy comes from the first plain-text `Statement` in
the configured `voiceSource` MDX. `moodboardSource` points to a local source
manifest; preparation stages its images for offline preview and rendering.
Both paths are relative to `video.config.ts` and belong to each registered brand.
