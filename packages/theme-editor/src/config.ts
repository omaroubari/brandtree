import type { BrandColorValue, BrandtreeConfigInput } from "brandtree";

export type Config = BrandtreeConfigInput;
export type Path = (string | number)[];
export type Value = string | number | boolean | null | BrandColorValue;
export type Field = { path: Path; value: Value };

export function pathLabel(path: Path) {
  return path
    .map((key, i) =>
      typeof key === "number" ? `[${key}]` : (i ? "." : "") + key,
    )
    .join("");
}

// Flatten just the brand wrapper. Keep the project's property order in
// both the inspector and the export menu, including optional sections.
export function sectionPaths(config: Config): Path[] {
  return Object.keys(config)
    .flatMap((key) =>
      key === "brand"
        ? Object.keys(config.brand).map((section) => ["brand", section])
        : [[key]],
    )
    .filter((path) => atPath(config, path) !== undefined);
}

export function hasChanges(changes: Field[], path: Path) {
  return changes.some((change) =>
    path.every((key, i) => change.path[i] === key),
  );
}

export function atPath(config: Config, path: Path) {
  return path.reduce<unknown>(
    (node, key) => (node as Record<string, unknown>)[key],
    config,
  );
}

// Only replace existing leaves. Copy their ancestors so undo snapshots can
// share the rest of the tree, including large collections of translations.
export function replaceField(config: Config, { path, value }: Field): Config {
  function replace(node: unknown, depth: number): unknown {
    if (depth === path.length) return value;
    const key = path[depth];
    if (Array.isArray(node))
      return node.with(Number(key), replace(node[Number(key)], depth + 1));
    const object = node as Record<string, unknown>;
    return { ...object, [key]: replace(object[key], depth + 1) };
  }
  return replace(config, 0) as Config;
}

export function isShade(path: Path) {
  return path.length === 6 && path[2] === "palette" && path[4] === "shades";
}

export function children(node: object, path: Path) {
  return Object.entries(node)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => ({
      path: [...path, Array.isArray(node) ? Number(key) : key],
      value: value as unknown,
    }));
}

// A shade is one editable value even when a hex edit replaces an OKLCH object.
export function fields(node: unknown, path: Path = []): Field[] {
  if (node === undefined) return [];
  if (node === null || typeof node !== "object" || isShade(path))
    return [{ path, value: node as Value }];
  return children(node, path).flatMap((child) =>
    fields(child.value, child.path),
  );
}

// Rank property names and token IDs above prose that happens to mention them.
export function matchingPaths(config: Config, query: string) {
  const normalize = (text: string) =>
    text.replace(/[\s.\[\]_-]/g, "").toLowerCase();
  const needle = normalize(query);
  const keys: Path[] = [];
  const values: Path[] = [];
  for (const { path, value } of fields(config)) {
    const token = isShade(path)
      ? config.brand.colors.palette[Number(path[3])].id + "-" + path[5]
      : "";
    if (
      [pathLabel(path), token].some((text) => normalize(text).includes(needle))
    )
      keys.push(path);
    else if (normalize(JSON.stringify(value)).includes(needle))
      values.push(path);
  }
  return [...keys, ...values];
}

export function changedFields(initial: Config, config: Config) {
  return fields(config).filter(({ path, value }) => {
    const before = atPath(initial, path);
    return (
      before !== value &&
      (!isShade(path) || JSON.stringify(before) !== JSON.stringify(value))
    );
  });
}

export type Parts = {
  filename: string;
  source: string;
  ranges: Record<string, [number, number]>;
};

export function editedSource(parts: Parts, changes: Field[]) {
  const edits = [];
  for (const { path, value } of changes) {
    const hex =
      typeof value === "object" && value?.space === "hex"
        ? value.value
        : undefined;
    const literal = hex && parts.ranges[JSON.stringify([...path, "value"])];
    const range = literal || parts.ranges[JSON.stringify(path)];
    // Never offer a download that silently drops an edit to a computed section.
    if (!range) return null;
    edits.push({
      start: range[0],
      end: range[1],
      value: literal ? hex : value,
    });
  }
  let source = parts.source;
  for (const { start, end, value } of edits.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, start) + JSON.stringify(value) + source.slice(end);
  }
  return source;
}
