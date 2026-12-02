/** The Image Ultra mark. Same artwork as `app/icon.svg` (from `brand/favicon.svg`). */
export function Logo({ size = 22 }: { size?: number }) {
  return <img src="/icon.svg" width={size} height={size} alt="" aria-hidden="true" />;
}
