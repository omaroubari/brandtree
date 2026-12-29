import ts from "typescript";
import { schemeRoles, shadeSteps, type BrandConfig } from "brandtree/brand";

type Segment = string | number;

// Keep the TypeScript parser on the server. The browser only needs source
// offsets and each editable field's original value to produce a minimal diff.
export function configParts(source: string, brand: BrandConfig) {
  const file = ts.createSourceFile(
    "brandtree.config.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  const expression = file.statements.find(ts.isExportAssignment)?.expression;
  const root =
    expression &&
    ts.isCallExpression(expression) &&
    ts.isIdentifier(expression.expression) &&
    expression.expression.text === "defineConfig"
      ? expression.arguments[0]
      : expression;

  function at(
    node: ts.Expression | undefined,
    key: Segment,
  ): ts.Expression | undefined {
    if (!node) return;
    if (ts.isArrayLiteralExpression(node)) {
      if (typeof key !== "number" || node.elements.some(ts.isSpreadElement))
        return;
      return node.elements[key];
    }
    if (!ts.isObjectLiteralExpression(node)) return;
    // A later spread or computed key could shadow the field we found.
    for (const prop of [...node.properties].reverse()) {
      if (ts.isSpreadAssignment(prop) || ts.isComputedPropertyName(prop.name))
        return;
      if (
        (ts.isIdentifier(prop.name) ||
          ts.isStringLiteral(prop.name) ||
          ts.isNumericLiteral(prop.name)) &&
        prop.name.text === String(key)
      )
        return ts.isPropertyAssignment(prop) ? prop.initializer : undefined;
    }
  }

  const fields: { path: Segment[]; value: unknown }[] = [
    { path: ["theme", "default"], value: brand.theme.default },
  ];
  for (const mode of ["light", "dark"] as const) {
    for (const role of schemeRoles)
      fields.push({
        path: ["theme", mode, role],
        value: brand.theme[mode][role],
      });
  }
  brand.colors.palette.forEach((family, index) => {
    for (const step of shadeSteps)
      fields.push({
        path: ["colors", "palette", index, "shades", String(step)],
        value: family.shades[step],
      });
  });

  const edits = [];
  const brandNode = at(root, "brand");
  for (const { path, value } of fields) {
    const node = path.reduce<ts.Expression | undefined>(at, brandNode);
    if (!node) return null;
    edits.push({
      path,
      original: JSON.stringify(value),
      start: node.getStart(file),
      end: node.end,
    });
  }
  return { source, edits: edits.sort((a, b) => b.start - a.start) };
}
