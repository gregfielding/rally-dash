/**
 * Stamp the `learning` cache on brand designs + their products from
 * lib/learningTaxonomy.js. Idempotent — re-run after every upload wave or registry edit.
 *
 *   node scripts/backfill-learning-fields.js --dry-run
 *   node scripts/backfill-learning-fields.js
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const { resolveLearningForDesign, CHEEK_SCALE_CALIBRATED } = require("../lib/learningTaxonomy");

const DRY = process.argv.includes("--dry-run");
const BRAND_TEAMS = ["rally_brand", "city_brand"];

(async () => {
  const designs = await db.collection("designs").where("teamId", "in", BRAND_TEAMS).get();
  const learningByDesign = new Map();
  const unclassified = [];
  let designWrites = 0;

  for (const d of designs.docs) {
    const x = d.data();
    const learning = resolveLearningForDesign(x);
    if (!learning) {
      unclassified.push(`${x.name} (family=${x.designFamily || "?"})`);
      continue;
    }
    const stamped = { ...learning, cheekCalibrated: CHEEK_SCALE_CALIBRATED };
    learningByDesign.set(d.id, stamped);
    if (JSON.stringify(x.learning || null) === JSON.stringify(stamped)) continue;
    designWrites++;
    if (!DRY) await d.ref.update({ learning: stamped });
  }

  const products = await db.collection("rp_products").get();
  let productWrites = 0;
  let orphanProducts = 0;
  for (const p of products.docs) {
    const x = p.data();
    const learning = learningByDesign.get(x.designId);
    if (!learning) {
      orphanProducts++;
      continue;
    }
    if (JSON.stringify(x.learning || null) === JSON.stringify(learning)) continue;
    productWrites++;
    if (!DRY) await p.ref.update({ learning });
  }

  console.log(`${DRY ? "[dry] " : ""}designs: ${designs.size} scanned, ${designWrites} ${DRY ? "would update" : "updated"}`);
  console.log(`${DRY ? "[dry] " : ""}products: ${products.size} scanned, ${productWrites} ${DRY ? "would update" : "updated"}, ${orphanProducts} without a classified design`);
  if (unclassified.length) console.log("UNCLASSIFIED designs (add to REGISTRY):\n  " + unclassified.join("\n  "));
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
