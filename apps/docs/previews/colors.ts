import { colorToHex, resolveColor } from "brandtree/brand/tokens";
import { demoBrand } from "./brand";

export const hex = (id: string) =>
  colorToHex(resolveColor(demoBrand, id).value);
export const blues = [100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map(
  (shade) => ({
    shade,
    color: hex(`blue-${shade}`),
  }),
);
