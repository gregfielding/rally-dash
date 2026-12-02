/**
 * Convert every color-only product to Color × Size on Shopify (2026-09-11).
 * Spawn copied blank.shopifyVariantMode with a "color" fallback, so 51 of 53 staged
 * products synced one XS variant per color and no Size option. Blanks are now
 * color_size; this patches existing products and re-syncs them as DRAFT.
 *
 *   node scripts/_tmp_convert_color_size.js --dry-run
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const DRY = process.argv.includes("--dry-run");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const products = await db.collection("rp_products").get();
  const targets = products.docs.filter((p) => p.data().shopifyVariantMode !== "color_size");
  const byBlank = {};
  targets.forEach((p) => { const c = p.data().blankStyleCode || p.data().blankId; byBlank[c] = (byBlank[c] || 0) + 1; });
  console.log(`${DRY ? "[dry] " : ""}${targets.length} products to convert:`, JSON.stringify(byBlank));
  if (DRY) process.exit(0);

  const since = new Date();
  for (const p of targets) {
    /**
     * Color mode wrote each color's single Shopify variant id onto all 5 size docs;
     * a Color × Size productSet would send that id 5× ("Duplicated input value").
     * Clear the links so Shopify rebuilds variants under the same product id.
     */
    const vs = await p.ref.collection("variants").get();
    const batch = db.batch();
    vs.docs.forEach((v) => {
      if (v.data().shopify && v.data().shopify.variantId) batch.update(v.ref, { "shopify.variantId": admin.firestore.FieldValue.delete() });
    });
    await batch.commit();
    await p.ref.update({ shopifyVariantMode: "color_size", shopifyStatus: "DRAFT", updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    await db.collection("shopifySyncJobs").add({
      entityType: "product",
      entityId: p.id,
      action: "create_or_update",
      status: "queued",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await sleep(2000);
  }
  console.log(`ENQUEUED ${targets.length} conversions; polling…`);

  for (let i = 0; i < 60; i++) {
    await sleep(10000);
    const snap = await db.collection("shopifySyncJobs").where("createdAt", ">", since).get();
    const by = {};
    snap.docs.forEach((d) => { by[d.data().status] = (by[d.data().status] || 0) + 1; });
    if (snap.size >= targets.length && (by.succeeded || 0) + (by.failed || 0) >= snap.size) {
      console.log("DONE", JSON.stringify(by));
      snap.docs.filter((d) => d.data().status === "failed").forEach((d) => console.log("  FAILED", d.data().entityId, String(d.data().error).slice(0, 200)));
      break;
    }
  }
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
