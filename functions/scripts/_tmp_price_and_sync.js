/**
 * Price + draft-sync all rp_products to Shopify ([G]-approved 2026-07-06):
 * TR3008 $28 · 1822GD $32 · HF07 $69 · 8394 $25. All pushed as DRAFT.
 * Weights are estimates (grams, garment+pack) — adjust later if postage says so.
 * Patches parents, runs readinessCheck locally, enqueues shopifySyncJobs for
 * the deployed onShopifySyncJobCreated worker (full persistence path).
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash", storageBucket: "rally-dash.firebasestorage.app" });
const db = admin.firestore();
const { readinessCheck } = require("../shopifySync");

const BY_BLANK = {
  DMn0kDelrXsoh0ezJ6At: { label: "TR3008", price: 28, grams: 140 },
  jeilJdLgGUzdkamNoamD: { label: "1822GD", price: 32, grams: 160 },
  LkZFIxcRGtiATyDKHndQ: { label: "HF07", price: 69, grams: 650 },
  fAHbUEeLBWiou0qS9RAW: { label: "8394", price: 25, grams: 40 },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const snap = await db.collection("rp_products").get();
  const ready = [];
  const notReady = [];
  for (const doc of snap.docs) {
    const p = doc.data();
    const cfg = BY_BLANK[p.blankId];
    if (!cfg) { notReady.push({ id: doc.id, title: p.title, missing: ["unknown blankId " + p.blankId] }); continue; }
    await doc.ref.update({
      "pricing.basePrice": cfg.price,
      "shipping.defaultWeightGrams": cfg.grams,
      shopifyStatus: "DRAFT",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const fresh = (await doc.ref.get()).data();
    const variantSnap = await doc.ref.collection("variants").get();
    const variantDocs = variantSnap.docs.map((d) => ({ id: d.id, firestoreDocId: d.id, ...d.data() }));
    const r = readinessCheck(fresh, { variantDocs, printSides: fresh.fulfillmentSummary?.printSides || null });
    if (r.ready) ready.push({ id: doc.id, title: p.title, blank: cfg.label });
    else notReady.push({ id: doc.id, title: p.title, blank: cfg.label, missing: r.missing });
  }
  console.log(`READY: ${ready.length} | NOT READY: ${notReady.length}`);
  notReady.forEach((n) => console.log(`  ✗ [${n.blank || "?"}] ${n.title}: ${n.missing.join(", ")}`));

  // enqueue jobs sequentially (gentle on Shopify rate limits — worker fires per create)
  let enqueued = 0;
  for (const p of ready) {
    await db.collection("shopifySyncJobs").add({
      entityType: "product",
      entityId: p.id,
      action: "create_or_update",
      status: "queued",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    enqueued++;
    if (enqueued % 5 === 0) console.log(`  enqueued ${enqueued}/${ready.length}...`);
    await sleep(2500);
  }
  console.log(`ENQUEUED ${enqueued} sync jobs (DRAFT status). Poll shopifySyncJobs for results.`);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
