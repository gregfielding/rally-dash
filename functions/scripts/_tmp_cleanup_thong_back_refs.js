/**
 * After the 8390 switch to FRONT print (2026-09-11): a force re-render adds the new
 * flat_front_designed role but never deletes roles the plan stopped producing, so the
 * broken back render (text on bare skin) and the stale clean front still sit on every
 * variant — in the Shopify gallery source (flatRenders), media, generatedRenderOutputs,
 * and the fulfillment print refs — plus the product thumbnail.
 *
 *   node scripts/_tmp_cleanup_thong_back_refs.js --dry-run
 */
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const DRY = process.argv.includes("--dry-run");
const THONG = "HBRYSa8JzVyNGonZ6mvT";
const FV = admin.firestore.FieldValue;
const STALE = /model_back_designed|flat_front_clean/;

(async () => {
  const products = await db.collection("rp_products").where("blankId", "==", THONG).get();
  let variantWrites = 0;
  const removedKinds = {};
  const bump = (k) => { removedKinds[k] = (removedKinds[k] || 0) + 1; };

  for (const p of products.docs) {
    const px = p.data();
    const dm = px.displayMedia || {};
    if (dm.thumbUrl && STALE.test(dm.thumbUrl)) {
      bump("product.displayMedia.thumbUrl → heroUrl");
      if (!DRY) await p.ref.update({ "displayMedia.thumbUrl": dm.heroUrl || FV.delete() });
    }

    const vs = await p.ref.collection("variants").get();
    for (const v of vs.docs) {
      const x = v.data();
      const patch = {};
      const fr = x.flatRenders || {};
      if (fr.model_blended && fr.model_blended.back && STALE.test(fr.model_blended.back.url || "")) { patch["flatRenders.model_blended.back"] = FV.delete(); bump("flatRenders.model_blended.back"); }
      if (fr.flat_clean && fr.flat_clean.front && STALE.test(fr.flat_clean.front.url || "")) { patch["flatRenders.flat_clean.front"] = FV.delete(); bump("flatRenders.flat_clean.front"); }
      if (x.media && x.media.heroBack && STALE.test(x.media.heroBack)) { patch["media.heroBack"] = FV.delete(); bump("media.heroBack"); }
      const refs = (x.fulfillmentPackage && x.fulfillmentPackage.printFileRefs) || {};
      for (const [k, url] of Object.entries(refs)) {
        if (typeof url === "string" && STALE.test(url)) { patch[`fulfillmentPackage.printFileRefs.${k}`] = FV.delete(); bump(`fulfillmentPackage.printFileRefs.${k}`); }
      }
      if (Array.isArray(x.generatedRenderOutputs)) {
        const kept = x.generatedRenderOutputs.filter((o) => !(o && STALE.test(o.url || "")));
        if (kept.length !== x.generatedRenderOutputs.length) { patch.generatedRenderOutputs = kept; bump("generatedRenderOutputs entries"); }
      }
      if (x.mockupUrl && STALE.test(x.mockupUrl)) { patch.mockupUrl = FV.delete(); bump("mockupUrl"); }
      if (Object.keys(patch).length) {
        variantWrites++;
        if (!DRY) await v.ref.update(patch);
      }
    }
  }

  console.log(`${DRY ? "[dry] " : ""}${products.size} thong products, ${variantWrites} variant docs ${DRY ? "would be" : ""} cleaned`);
  Object.entries(removedKinds).forEach(([k, n]) => console.log(`  ${n}× ${k}`));

  if (!DRY) {
    const leftovers = [];
    for (const p of products.docs) {
      const scan = (obj, path) => {
        if (!obj || typeof obj !== "object" || typeof obj.toDate === "function") return;
        for (const [k, val] of Object.entries(obj)) {
          const pth = path ? `${path}.${k}` : k;
          if (typeof val === "string" && STALE.test(val) && !pth.includes("recipeProvenance")) leftovers.push(pth);
          else if (typeof val === "object") scan(val, pth);
        }
      };
      scan((await p.ref.get()).data(), "product");
      for (const v of (await p.ref.collection("variants").get()).docs) scan(v.data(), "variant");
    }
    console.log(leftovers.length ? `LEFTOVER stale refs: ${[...new Set(leftovers)].join(", ")}` : "verified: no stale back/clean-front refs remain");
  }
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
