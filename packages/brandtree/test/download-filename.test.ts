import { describe, expect, it } from "vitest";

import { downloadFilename } from "../src/brand/download-filename";

describe("downloadFilename", () => {
  it.each([
    ["/brand/logotype-dark.svg", "logotype-dark.svg"],
    [
      "https://example.com/a/lockup%20v2.svg?name=archive.zip#view",
      "lockup v2.svg",
    ],
    ["//example.com/a/%D8%B4%D8%B9%D8%A7%D8%B1.svg", "شعار.svg"],
    ["/a/logo%2Fname.svg", "logo%2Fname.svg"],
    ["/a/logo%E2%80%AE.svg", "logo%E2%80%AE.svg"],
    ["/a/logo%20%ZZ.svg", "logo%20%ZZ.svg"],
  ])(
    "shows the terminal path in %s without changing the URL",
    (href, expected) => {
      expect(downloadFilename(href)).toBe(expected);
    },
  );

  it.each([
    "",
    "#fragment",
    "?file=zip",
    "/brand/",
    "https://example.com",
    "mailto:art@example.com",
    "https://[",
  ])("does not invent a filename for %s", (href) =>
    expect(downloadFilename(href)).toBeUndefined(),
  );
});
