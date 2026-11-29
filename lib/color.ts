/** WCAG contrast helpers (BRD 10.2). */
function luminance(hex: string): number {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Picks white or dark ink, whichever has the higher contrast on `bg`. */
export function readableTextOn(bg: string, dark = "#1f2937", light = "#ffffff"): string {
  return contrastRatio(bg, light) >= contrastRatio(bg, dark) ? light : dark;
}
