import ts from "typescript";
import { basename } from "node:path";
import { readFileSync } from "node:fs";
import { brandtreeConfigSchema } from "brandtree/core/schema";
import { createModuleLoader } from "brandtree/core/load-module";
import { findConfigFile } from "brandtree/core/project";
import { fields, isShade, type Config, type Parts } from "./config";

// Keep the authored input for editing. The schema adds defaults and expands
// font fallbacks, which belong in the preview but not in copied snippets.
export async function loadEditor(root: string) {
  const file = findConfigFile(root);
  if (!file) throw new Error(`No Brandtree config found in ${root}`);
  const initial = (await createModuleLoader()(file)) as Config;
  const { brand } = brandtreeConfigSchema.parse(initial);
  const parts = configParts(
    readFileSync(file, "utf8"),
    initial,
    basename(file),
  );
  return { initial, brand, parts };
}

// Keep the TypeScript parser on the server. The browser only needs source
// offsets to produce a minimal diff.
export function configParts(
  source: string,
  config: Config,
  filename = "brandtree.config.ts",
): Parts {
  const file = ts.createSourceFile(
    filename,
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  function unwrap(node?: ts.Expression): ts.Expression | undefined {
    while (
      node &&
      (ts.isAsExpression(node) ||
        ts.isSatisfiesExpression(node) ||
        ts.isParenthesizedExpression(node))
    )
      node = node.expression;
    return node;
  }
  const expression = unwrap(
    file.statements.find(ts.isExportAssignment)?.expression,
  );
  const root =
    expression &&
    ts.isCallExpression(expression) &&
    ts.isIdentifier(expression.expression) &&
    expression.expression.text === "defineConfig"
      ? expression.arguments[0]
      : expression;

  function at(
    node: ts.Expression | undefined,
    key: string | number,
  ): ts.Expression | undefined {
    node = unwrap(node);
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

  const ranges: Parts["ranges"] = {};
  for (const { path, value } of fields(config)) {
    const node = path.reduce<ts.Expression | undefined>(at, root);
    if (!node) continue;
    ranges[JSON.stringify(path)] = [node.getStart(file), node.end];
    // Preserve comments and formatting inside a hex shade. An OKLCH to
    // hex conversion still needs to replace the complete object.
    if (
      isShade(path) &&
      value &&
      typeof value === "object" &&
      value.space === "hex"
    ) {
      const hex = at(node, "value");
      if (hex)
        ranges[JSON.stringify([...path, "value"])] = [
          hex.getStart(file),
          hex.end,
        ];
    }
  }
  return { source, filename, ranges };
}
