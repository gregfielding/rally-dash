/**
 * Force re-render every 1822GD crop tank after the 2026-09-11 tone fix
 * (inverted preferredArtworkTone → wrong-contrast ink on every color).
 * Same path as the bulkRetryProductAssets callable: supersede open batches,
 * start a fresh batch; model renders run in the deployed job workers.
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash", storageBucket: "rally-dash.firebasestorage.app" });
const db = admin.firestore();
const { startInitialProductAssetBatch } = require("../lib/startInitialProductAssetBatch");

const UID = "ObfUh95u6FYSA0ySksql4AL0L1l2";
const CROP = "jeilJdLgGUzdkamNoamD";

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

function deriveAvailableSizesFromBlank(blank) {
  const order = ["XS", "S", "M", "L", "XL"];
  const allowed = new Set(order);
  const raw = blank && blank.garmentSizes;
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const picked = new Set();
  for (const s of raw) {
    if (typeof s === "string" && allowed.has(s)) picked.add(s);
  }
  const out = [];
  for (const code of order) {
    if (picked.has(code)) out.push(code);
  }
  return out.length ? out : null;
}

function deriveSizesForProductMatrix(blank) {
  const fromBlank = deriveAvailableSizesFromBlank(blank);
  if (fromBlank && fromBlank.length > 0) return fromBlank;
  return ["XS", "S", "M", "L", "XL"];
}

(async () => {
  const products = await db.collection("rp_products").where("blankId", "==", CROP).get();
  console.log(`re-rendering ${products.size} crop tank products`);
  let ok = 0;
  for (const p of products.docs) {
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
      const good = out && out.ok !== false;
      if (good) ok++;
      console.log(`${good ? "✓" : "✗"} ${p.data().name} → batch ${out && out.assetsBatchId}${good ? "" : ` (${out && (out.code || out.message)})`}`);
    } catch (e) {
      console.log(`✗ ${p.data().name}: ${e.message}`);
    }
  }
  console.log(`STARTED ${ok}/${products.size}`);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
