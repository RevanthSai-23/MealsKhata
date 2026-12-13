// Draws the app icon as SVG and writes the PNG sizes the PWA needs.
// Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

/** Peacock squircle, turmeric plate ring, white "paid" tick. `pad` shrinks the art for maskable icons. */
function svg({ rounded = true, pad = 0 } = {}) {
  const s = 512;
  const k = 1 - pad * 2; // art scale
  const o = (s * pad); // art offset
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16677A"/><stop offset="0.7" stop-color="#0C3A45"/><stop offset="1" stop-color="#082A32"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.18" r="0.55">
      <stop offset="0" stop-color="#F0B53A" stop-opacity="0.55"/><stop offset="1" stop-color="#F0B53A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${s}" height="${s}" rx="${rounded ? 116 : 0}" fill="url(#bg)"/>
  <rect width="${s}" height="${s}" rx="${rounded ? 116 : 0}" fill="url(#glow)"/>
  <g transform="translate(${o} ${o}) scale(${k})">
    <circle cx="256" cy="262" r="150" fill="none" stroke="#F0B53A" stroke-width="30"/>
    <circle cx="256" cy="262" r="104" fill="#FFFFFF" fill-opacity="0.12"/>
    <path d="M196 266 L240 308 L322 216" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;
}

await mkdir("public/icons", { recursive: true });
const out = [
  ["public/icons/icon-192.png", 192, svg()],
  ["public/icons/icon-512.png", 512, svg()],
  ["public/icons/maskable-512.png", 512, svg({ rounded: false, pad: 0.1 })],
  ["src/app/apple-icon.png", 180, svg({ rounded: false, pad: 0.06 })],
  ["src/app/icon.png", 64, svg()],
];
for (const [file, size, art] of out) {
  await writeFile(file, await sharp(Buffer.from(art)).resize(size, size).png().toBuffer());
  console.log("wrote", file);
}
await writeFile("public/icons/icon.svg", svg());
