/**
 * Re-render only the recalibrated 1822GD colors (2026-09-11):
 *   Creme — mask regenerated (old SAM mask lost the right third of the fabric → clipped text)
 *   White, Reflex Blue — quads fit inside the garment mask (corners overlapped arm/armhole)
 * Scoped via variantIdsFilter so Black / Sage / Light Pink renders are left alone.
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash", storageBucket: "rally-dash.firebasestorage.app" });
const db = admin.firestore();
const { startInitialProductAssetBatch } = require("../lib/startInitialProductAssetBatch");

const UID = "ObfUh95u6FYSA0ySksql4AL0L1l2";
const CROP = "jeilJdLgGUzdkamNoamD";
const COLORS = new Set(["Creme", "White", "Reflex Blue"]);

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
  const products = await db.collection("rp_products").where("blankId", "==", CROP).get();
  let ok = 0;
  for (const p of products.docs) {
    const vs = await p.ref.collection("variants").get();
    const variantIdsFilter = vs.docs
      .filter((d) => COLORS.has((d.data().optionValues || {}).color))
      .map((d) => d.id);
    if (!variantIdsFilter.length) {
      console.log(`- ${p.data().name}: no variants in target colors`);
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
        variantIdsFilter,
        launchOptions: { autoSyncShopify: false },
      });
      const good = out && out.ok !== false;
      if (good) ok++;
      console.log(`${good ? "✓" : "✗"} ${p.data().name} (${variantIdsFilter.length} variants) → ${out && out.assetsBatchId}`);
    } catch (e) {
      console.log(`✗ ${p.data().name}: ${e.message}`);
    }
  }
  console.log(`COLOR RE-RENDER STARTED ${ok}/${products.size}`);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
