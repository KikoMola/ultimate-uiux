#!/usr/bin/env node
// WCAG 2.x contrast checker.
// Usage: node contrast.mjs <foreground> <background> [<foreground> <background> ...]
// Colors: #RGB, #RRGGBB, or #RRGGBBAA (alpha is composited over the background).
// Example: node contrast.mjs "#8F8F8F" "#0A0A0A" "#FFFFFF" "#14B8A6"

const parse = (hex) => {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) throw new Error(`Invalid color: ${hex}`);
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
};

const composite = (fg, bg) => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
});

const luminance = ({ r, g, b }) => {
  const ch = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};

const ratio = (fgHex, bgHex) => {
  const bg = parse(bgHex);
  const fg = composite(parse(fgHex), bg);
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
};

const args = process.argv.slice(2);
if (args.length < 2 || args.length % 2) {
  console.error('Usage: node contrast.mjs <fg> <bg> [<fg> <bg> ...]');
  process.exit(1);
}

let failed = false;
for (let i = 0; i < args.length; i += 2) {
  const r = ratio(args[i], args[i + 1]);
  const mark = (ok) => (ok ? 'PASS' : 'FAIL');
  console.log(
    `${args[i]} on ${args[i + 1]}: ${r.toFixed(2)}:1  ` +
      `body text (4.5) ${mark(r >= 4.5)} · large text/UI (3) ${mark(r >= 3)} · AAA (7) ${mark(r >= 7)}`
  );
  if (r < 4.5) failed = true;
}
process.exit(failed ? 2 : 0);
