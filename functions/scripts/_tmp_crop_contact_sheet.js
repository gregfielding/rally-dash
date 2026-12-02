/**
 * Crop tank QA contact sheet: 3 design shapes × 6 colors, cropped to the chest
 * so clipping, contrast, and size read at a glance.
 *   rows: COMES OFF (one-liner) · FLUENT BASKETBALL (two-line) · ANOTHER BEER (four-line)
 *   cols: Black · White · Creme · Reflex Blue · Sage · Light Pink
 * Prints each tile's render timestamp so stale renders are obvious.
 */
const sharp = require("sharp");
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();

const OUT = "/private/tmp/claude-501/-Users-gregfielding-Projects-Rally-Dashboard/65fc3484-cd64-45de-995a-3730e050b8b5/scratchpad/qa_wave2/crop_contact_sheet.png";
const CROP = "jeilJdLgGUzdkamNoamD";
const ROWS = [["4zHt7mOn3V9XrBZQuzLS", "COMES OFF"], ["Q4ZKEX3RHSjzvtJ9cW9i", "FLUENT BK"], ["KT8N7VRBwGEV7k6CHGaB", "ANOTHER BEER"]];
const COLS = ["Black", "White", "Creme", "Reflex Blue", "Sage", "Light Pink"];
const TW = 300;
const TH = 300;
/** Chest region of the 1500x2250 model photos (normalized). */
const REGION = { left: 0.26, top: 0.24, width: 0.5, height: 0.34 };

(async () => {
  const tiles = [];
  for (const [designId, label] of ROWS) {
    const ps = await db.collection("rp_products").where("designId", "==", designId).where("blankId", "==", CROP).limit(1).get();
    const product = ps.docs[0];
    const vs = product ? await product.ref.collection("variants").get() : { docs: [] };
    for (const color of COLS) {
      const vd = vs.docs.map((d) => d.data()).find((x) => (x.optionValues || {}).color === color && x.flatRenders && x.flatRenders.model_blended && x.flatRenders.model_blended.front);
      let tile;
      let stamp = "missing";
      if (vd) {
        const r = vd.flatRenders.model_blended.front;
        const t = r.generatedAt && r.generatedAt.toDate ? r.generatedAt.toDate() : null;
        stamp = t ? t.toISOString().slice(11, 19) : "?";
        const buf = Buffer.from(await fetch(r.url).then((x) => x.arrayBuffer()));
        const m = await sharp(buf).metadata();
        tile = await sharp(buf)
          .extract({
            left: Math.round(REGION.left * m.width),
            top: Math.round(REGION.top * m.height),
            width: Math.round(REGION.width * m.width),
            height: Math.round(REGION.height * m.height),
          })
          .resize(TW, TH, { fit: "cover" })
          .png()
          .toBuffer();
      } else {
        tile = await sharp({ create: { width: TW, height: TH, channels: 3, background: "#dddddd" } }).png().toBuffer();
      }
      const caption = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}"><rect x="0" y="0" width="${TW}" height="22" fill="rgba(255,255,255,0.85)"/><text x="6" y="16" font-size="14" font-family="Helvetica" font-weight="700" fill="#d10040">${label} · ${color} · ${stamp}</text></svg>`);
      tiles.push(await sharp(tile).composite([{ input: caption }]).png().toBuffer());
      console.log(`${label.padEnd(13)} ${color.padEnd(12)} rendered ${stamp} UTC`);
    }
  }
  await sharp({ create: { width: TW * COLS.length, height: TH * ROWS.length, channels: 3, background: "#ffffff" } })
    .composite(tiles.map((t, i) => ({ input: t, left: (i % COLS.length) * TW, top: Math.floor(i / COLS.length) * TH })))
    .png()
    .toFile(OUT);
  console.log("SHEET:", OUT);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
