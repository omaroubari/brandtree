/** Shared pointer artwork keeps the Drive search and composer hover consistent. */
export function PointerCursor({
  ink,
  outline,
  pressed = false,
}: {
  ink: string;
  outline: string;
  pressed?: boolean;
}) {
  return (
    <svg
      width="25"
      height="32"
      viewBox="0 0 25 32"
      fill={ink}
      stroke={outline}
      strokeWidth="1.5"
      style={{
        scale: pressed ? 0.88 : 1,
        transformOrigin: "top left",
      }}
      aria-hidden="true">
      <path d="M2 1v25l6-7 5 11 5-2-5-11 10-1L2 1Z" />
    </svg>
  );
}
