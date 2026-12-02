/**
 * Shopify DRAFT sync after the 2026-09-11 tone fix:
 *   - re-sync every crop tank (the 11 July drafts carry wrong-contrast images)
 *   - first sync of wave-2 hero products
 * Gates: assetsStatus complete; crop tanks must have renders newer than the fix;
 * thongs (8390) held pending the print-side decision. Forces shopifyStatus DRAFT —
 * the sync worker defaults to ACTIVE without it.
 *
 *   node scripts/_tmp_sync_wave2_and_crop_drafts.js --dry-run
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const DRY = process.argv.includes("--dry-run");

const CROP = "jeilJdLgGUzdkamNoamD";
const THONG = "HBRYSa8JzVyNGonZ6mvT";
/** Crop renders must be newer than this — pass the start time of the last calibration re-render. */
const sinceIdx = process.argv.indexOf("--since");
if (sinceIdx < 0 || !process.argv[sinceIdx + 1]) {
  console.error("usage: --since <ISO timestamp of the last crop re-render start> [--dry-run]");
  process.exit(1);
}
const TONE_FIX_AT = new Date(process.argv[sinceIdx + 1]).getTime();
if (!Number.isFinite(TONE_FIX_AT)) {
  console.error("invalid --since timestamp");
  process.exit(1);
}
/** Thongs re-render on their own schedule; defaults to --since when not given. */
const thongIdx = process.argv.indexOf("--thong-since");
const THONG_SINCE = thongIdx >= 0 ? new Date(process.argv[thongIdx + 1]).getTime() : TONE_FIX_AT;
if (!Number.isFinite(THONG_SINCE)) {
  console.error("invalid --thong-since timestamp");
  process.exit(1);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newestModelRenderMs(productRef) {
  const vs = await productRef.collection("variants").get();
  let newest = 0;
  for (const v of vs.docs) {
    const fr = v.data().flatRenders || {};
    for (const views of Object.values(fr)) {
      for (const r of Object.values(views || {})) {
        const t = r && r.generatedAt;
        const ms = t && t.toMillis ? t.toMillis() : typeof t === "number" ? t : t ? Date.parse(t) : 0;
        if (ms > newest) newest = ms;
      }
    }
  }
  return newest;
}

(async () => {
  const wave2 = await db.collection("designs").where("importBatchId", "==", "script_drop1_wave2_heroes").get();
  const wave2Ids = new Set(wave2.docs.map((d) => d.id));
  const all = await db.collection("rp_products").get();

  const queue = [];
  for (const p of all.docs) {
    const x = p.data();
    const isCrop = x.blankId === CROP;
    const isWave2 = wave2Ids.has(x.designId);
    if (!isCrop && !isWave2) continue;
    if (x.blankId === THONG) {
      const stale = (x.displayMedia && /model_back_designed/.test(x.displayMedia.thumbUrl || "")) || x.fulfillmentSummary?.printSides?.effectiveBack;
      if (stale) { console.log(`⏸ held (thong still back-print): ${x.name}`); continue; }
      const newest = await newestModelRenderMs(p.ref);
      if (newest < THONG_SINCE) { console.log(`… thong renders predate --thong-since: ${x.name}`); continue; }
    }
    if (x.assetsStatus !== "complete") { console.log(`… not ready (${x.assetsStatus}): ${x.name}`); continue; }
    if (isCrop) {
      const newest = await newestModelRenderMs(p.ref);
      if (newest < TONE_FIX_AT) { console.log(`… crop renders predate tone fix: ${x.name}`); continue; }
    }
    queue.push({ ref: p.ref, name: x.name, resync: !!(x.shopify && x.shopify.productId) });
  }

  console.log(`\n${DRY ? "[dry] " : ""}would enqueue ${queue.length}: ${queue.filter((q) => q.resync).length} re-sync, ${queue.filter((q) => !q.resync).length} first sync`);
  if (DRY) { queue.forEach((q) => console.log(`  ${q.resync ? "re-sync" : "new    "} ${q.name}`)); process.exit(0); }

  for (const q of queue) {
    await q.ref.update({ shopifyStatus: "DRAFT", updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    await db.collection("shopifySyncJobs").add({
      entityType: "product",
      entityId: q.ref.id,
      action: "create_or_update",
      status: "queued",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await sleep(2000);
  }
  console.log(`ENQUEUED ${queue.length} DRAFT sync jobs`);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
