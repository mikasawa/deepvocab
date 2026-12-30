const CAN_MIX =
  typeof CSS === 'undefined' || CSS.supports('color', 'color-mix(in oklab, red, blue)');

/**
 * `share` (0 to 1) of one CSS colour over another, custom properties included. Where the
 * browser cannot mix (Safari before 16.2, Chrome before 111, Firefox before 113) the
 * stronger one stands in: an unknown colour in an SVG attribute would leave nothing drawn.
 */
export function mixColors(over: string, share: number, under: string, canMix = CAN_MIX): string {
  if (!canMix) return share < 0.4 ? under : over;
  return `color-mix(in oklab, ${over} ${Math.round(share * 100)}%, ${under})`;
}
