/**
 * Fix inverted artwork-tone config on 1822GD (explicit preferredArtworkTone) and
 * 8390 (colorFamily) — blank variants AND every copied product-variant doc, since
 * the compositor lets product-variant tone fields override the blank row.
 * Garment semantics, matching TR3008/HF07/8394 which render correctly:
 *   dark garment → "dark" file (white ink) · light garment → "light" file (black ink)
 *   pink stays "white" (house rule: white ink on pink).
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const DRY = process.argv.includes("--dry-run");

const FIX = {
  jeilJdLgGUzdkamNoamD: {
    code: "1822GD",
    colors: {
      Black: { preferredArtworkTone: "dark", colorFamily: "dark" },
      "Reflex Blue": { preferredArtworkTone: "dark", colorFamily: "dark" },
      White: { preferredArtworkTone: "light", colorFamily: "light" },
      Creme: { preferredArtworkTone: "light", colorFamily: "light" },
      Sage: { preferredArtworkTone: "light", colorFamily: "light" },
      "Light Pink": { preferredArtworkTone: "white", colorFamily: "light" },
    },
  },
  HBRYSa8JzVyNGonZ6mvT: {
    code: "8390",
    colors: {
      Black: { preferredArtworkTone: "dark", colorFamily: "dark" },
      Navy: { preferredArtworkTone: "dark", colorFamily: "dark" },
      Blue: { preferredArtworkTone: "dark", colorFamily: "dark" },
      "Heather Grey": { preferredArtworkTone: "light", colorFamily: "light" },
      White: { preferredArtworkTone: "light", colorFamily: "light" },
      Pink: { preferredArtworkTone: "white", colorFamily: "light" },
    },
  },
};

const differs = (x, want) => x.preferredArtworkTone !== want.preferredArtworkTone || x.colorFamily !== want.colorFamily;

(async () => {
  for (const [blankId, { code, colors }] of Object.entries(FIX)) {
    const ref = db.collection("rp_blanks").doc(blankId);
    const b = (await ref.get()).data();
    if (Number(b.schemaVersion) !== 2 || b.status !== "active" || b.styleCode !== code) {
      console.log(`SKIP ${code}: guard failed`);
      continue;
    }
    let blankChanges = 0;
    const variants = b.variants.map((v) => {
      const want = colors[v.colorName];
      if (!want) {
        console.log(`  ${code} ${v.colorName}: no mapping — left unchanged`);
        return v;
      }
      if (!differs(v, want)) return v;
      blankChanges++;
      console.log(`  ${code} blank ${v.colorName}: pref ${v.preferredArtworkTone}→${want.preferredArtworkTone}, fam ${v.colorFamily}→${want.colorFamily}`);
      return { ...v, ...want };
    });
    if (blankChanges && !DRY) await ref.update({ variants, updatedAt: admin.firestore.FieldValue.serverTimestamp() });

    const products = await db.collection("rp_products").where("blankId", "==", blankId).get();
    let variantChanges = 0;
    const unmapped = new Set();
    let batch = db.batch();
    let n = 0;
    for (const p of products.docs) {
      const vs = await p.ref.collection("variants").get();
      for (const v of vs.docs) {
        const x = v.data();
        const color = (x.optionValues && x.optionValues.color) || x.colorName;
        const want = colors[color];
        if (!want) { unmapped.add(color); continue; }
        if (!differs(x, want)) continue;
        variantChanges++;
        if (!DRY) {
          batch.update(v.ref, want);
          if (++n >= 400) { await batch.commit(); batch = db.batch(); n = 0; }
        }
      }
    }
    if (!DRY && n) await batch.commit();
    console.log(`${DRY ? "[dry] " : ""}${code}: blank variants changed=${blankChanges} | ${products.size} products, product variants changed=${variantChanges}${unmapped.size ? ` | UNMAPPED colors: ${[...unmapped].join(", ")}` : ""}`);
  }
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
