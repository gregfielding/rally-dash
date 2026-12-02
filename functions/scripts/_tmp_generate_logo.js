/**
 * Header logo candidates: "Rally Panties" in Genty, black ink (Greg-approved direction).
 * Same SVG->sharp pattern as generate-design-files.js. Local files only — nothing uploaded.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const OUT = path.join(__dirname, "..", "..", "design_exports", "brand");
fs.mkdirSync(OUT, { recursive: true });
const INK = "#111111";

function svgFor(lines, fontSize) {
  const F = fontSize;
  const maxChars = Math.max(...lines.map((l) => l.length));
  const width = Math.ceil(maxChars * F * 0.9) + 200;
  const height = Math.ceil(lines.length * F * 1.15) + F;
  const texts = lines
    .map((line, i) => {
      const y = Math.round(F + i * F * 1.1);
      return `<text x="50%" y="${y}" text-anchor="middle" font-family="Genty" font-weight="400" font-size="${F}" fill="${INK}">${line}</text>`;
    })
    .join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">\n  ${texts}\n</svg>`;
}

async function render(lines, outName, targetW) {
  const trimmed = await sharp(Buffer.from(svgFor(lines, 400))).png().trim().toBuffer();
  const padded = await sharp(trimmed)
    .extend({ top: 30, bottom: 30, left: 30, right: 30, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  const final = await sharp(padded).resize({ width: targetW, withoutEnlargement: false }).png().toBuffer();
  fs.writeFileSync(path.join(OUT, outName), final);
  const m = await sharp(final).metadata();
  console.log(`${outName}: ${m.width}x${m.height}`);
  // white-bg preview jpeg for eyeballing
  const prev = await sharp({ create: { width: m.width + 120, height: m.height + 120, channels: 3, background: "#ffffff" } })
    .composite([{ input: final, left: 60, top: 60 }])
    .jpeg({ quality: 90 })
    .toBuffer();
  fs.writeFileSync(path.join(OUT, outName.replace(".png", "_preview.jpg")), prev);
}

(async () => {
  await render(["Rally", "Panties"], "logo_genty_black_stacked.png", 1200); // like current logo layout
  await render(["Rally Panties"], "logo_genty_black_oneline.png", 2000);
  console.log("OUT DIR:", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
