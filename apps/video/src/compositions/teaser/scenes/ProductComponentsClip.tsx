import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import type { VideoBrand } from "../../../brand/types";
import { Canvas } from "../../../components/Canvas";
import {
  ProductComponents,
  type ProductComponentsProps,
} from "../exhibits/ProductComponents";

function ComponentsMotionInner(
  props: Omit<ProductComponentsProps, "pressed"> & { press: number },
) {
  return (
    <Canvas brand={props.brand} transparent overflow="visible">
      <ProductComponents {...props} pressed={props.press >= 0.5} />
    </Canvas>
  );
}

const ComponentsMotion = Interactive.create({
  Component: ComponentsMotionInner,
  layout: "absolute-fill",
  schema: {
    paletteEntrance: {
      type: "number",
      default: 1,
      min: 0,
      max: 1,
      description: "Palette entrance",
      hiddenFromList: false,
    },
    logoEntrance: {
      type: "number",
      default: 1,
      min: 0,
      max: 1,
      description: "Clearspace entrance",
      hiddenFromList: false,
    },
    typeEntrance: {
      type: "number",
      default: 1,
      min: 0,
      max: 1,
      description: "Specimen entrance",
      hiddenFromList: false,
    },
    libraryEntrance: {
      type: "number",
      default: 1,
      min: 0,
      max: 1,
      description: "Component grid entrance",
      hiddenFromList: false,
    },
    microFrame: {
      type: "number",
      default: 0,
      min: 0,
      description: "Exhibit detail loop clock (frames)",
      hiddenFromList: false,
    },
    cursor: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Copy cursor approach",
      hiddenFromList: false,
    },
    hover: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Swatch hover",
      hiddenFromList: false,
    },
    press: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Copy press",
      hiddenFromList: false,
    },
    feedback: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Copied circle icon",
      hiddenFromList: false,
    },
    translation: {
      type: "number",
      default: 0,
      min: 0,
      max: 1,
      description: "Carry the selected swatch into the Markdown comparison",
      hiddenFromList: false,
    },
  },
});

function ProductComponentsClipInner({ brand }: { brand: VideoBrand }) {
  const frame = useCurrentFrame();
  return (
    <ComponentsMotion
      name="Brand components choreography"
      brand={brand}
      style={{
        overflow: "visible",
        opacity: 1,
      }}
      paletteEntrance={1}
      logoEntrance={1}
      typeEntrance={1}
      libraryEntrance={1}
      microFrame={interpolate(frame, [0, 46, 92, 122], [0, 46, 46, 76], {
        easing: Easing.linear,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      cursor={interpolate(Math.min(frame, 118) % 64, [0, 16, 56, 64], [0, 1, 1, 0], {
        easing: Easing.bezier(0.65, 0, 0.35, 1),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      hover={interpolate(Math.min(frame, 118) % 64, [16, 19, 56, 64], [0, 1, 1, 0], {
        easing: Easing.linear,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) * interpolate(frame, [117, 118], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      press={interpolate(Math.min(frame, 118) % 64, [21, 22, 26], [0, 1, 0], {
        easing: Easing.step1,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      feedback={interpolate(Math.min(frame, 118) % 64, [26, 32, 56, 64], [0, 1, 1, 0], {
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) * interpolate(frame, [117, 118], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
      translation={interpolate(frame, [118, 134], [0, 1], {
        easing: [
          Easing.bezier(
            0.33333333333333337,
            0.6666666666666667,
            0.6666666666666667,
            1,
          ),
        ],
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
    />
  );
}

export const ProductComponentsClip = Interactive.create({
  Component: ProductComponentsClipInner,
  layout: "absolute-fill",
  schema: {},
});
