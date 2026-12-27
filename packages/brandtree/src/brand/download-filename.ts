/** A URL-path hint, not the filename promised by a download server. */
export function downloadFilename(href: string): string | undefined {
  const target = href.trim();
  if (!target || /^[?#]/.test(target)) return;
  try {
    // Use a fixed base so relative paths work without exposing the current URL.
    const url = new URL(target, "https://brandtree.invalid/");
    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    const segment = url.pathname.split("/").at(-1);
    if (!segment) return;
    try {
      const decoded = decodeURIComponent(segment);
      // Keep separators and invisible control characters visibly URL-escaped.
      return /[\p{Cc}\p{Cf}\/\\]/u.test(decoded) ? segment : decoded;
    } catch {
      return segment;
    }
  } catch {
    return;
  }
}
