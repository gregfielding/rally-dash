/**
 * Re-render both 8390 thong products after the 2026-09-11 switch to FRONT print
 * ([G] decision: "thongs print on the front"). The blank is calibrated for
 * flat_front only (no model-front photo), so renders are flat-front designed.
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash", storageBucket: "rally-dash.firebasestorage.app" });
const db = admin.firestore();
const { startInitialProductAssetBatch } = require("../lib/startInitialProductAssetBatch");
const { resolvePrintSidesForProductBuild } = require("../lib/resolveDefaultPrintSides");
const { designPrintSidesForStyleCode } = require("../lib/pipelineReadiness");

const UID = "ObfUh95u6FYSA0ySksql4AL0L1l2";
const THONG = "HBRYSa8JzVyNGonZ6mvT";

function sanitizeForFirestore(value) {
  if (value === undefined) return null;
  if (value === null || typeof value !== "object") return value;
  if (value && typeof value.toDate === "function") return value;
  if (Array.isArray(value)) return value.map(sanitizeForFirestore);
  if (Object.getPrototypeOf(value) !== Object.prototype) return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v === undefined) continue;
    const sanitized = sanitizeForFirestore(v);
    if (sanitized !== undefined) out[k] = sanitized;
  }
  return out;
}

function deriveSizesForProductMatrix(blank) {
  const order = ["XS", "S", "M", "L", "XL"];
  const raw = blank && blank.garmentSizes;
  if (!Array.isArray(raw) || raw.length === 0) return order;
  const picked = new Set(raw.filter((s) => typeof s === "string" && order.includes(s)));
  const out = order.filter((c) => picked.has(c));
  return out.length ? out : order;
}

(async () => {
  const blank = (await db.collection("rp_blanks").doc(THONG).get()).data();
  console.log("preflight designPrintSides:", JSON.stringify(designPrintSidesForStyleCode("8390")), "| supportedRenderViews:", JSON.stringify(blank.supportedRenderViews));
  const products = await db.collection("rp_products").where("blankId", "==", THONG).get();
  for (const p of products.docs) {
    const design = (await db.collection("designs").doc(p.data().designId).get()).data();
    const sides = resolvePrintSidesForProductBuild(blank, design);
    console.log(`preflight ${p.data().name}: effectiveFront=${sides.effectiveFront} effectiveBack=${sides.effectiveBack} primary=${sides.primaryPlacementSide} canGenerate=${sides.canGenerate}`);
    if (!sides.effectiveFront || sides.effectiveBack) {
      console.log("  ✗ print-side resolution is not front-only — aborting this product");
      continue;
    }
    try {
      const out = await startInitialProductAssetBatch({
        db,
        admin,
        sanitizeForFirestore,
        deriveSizesForProductMatrix,
        productId: p.id,
        userId: UID,
        force: true,
        launchOptions: { autoSyncShopify: false },
      });
      console.log(`${out && out.ok !== false ? "✓" : "✗"} ${p.data().name} → batch ${out && out.assetsBatchId}`);
    } catch (e) {
      console.log(`✗ ${p.data().name}: ${e.message}`);
    }
  }
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
