/**
 * Rally weekly learning report (Jenna's 60-day plan, 2026-09-09).
 * Answers her five questions from the data we can reach today; sections that need
 * GA4 / Klaviyo / social access render as explicit placeholders, never as zeros.
 *
 *   node scripts/weekly-learning-report.js                 # last 7 days, ending now
 *   node scripts/weekly-learning-report.js --days 14
 *   node scripts/weekly-learning-report.js --end 2026-10-05
 *
 * Writes reports/weekly/<end-date>.md at the repo root and prints the path.
 */
const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash" });
const db = admin.firestore();
const { TEST_BUCKETS, CHEEK_SCALE_CALIBRATED, resolveLearningForDesign } = require("../lib/learningTaxonomy");

const argVal = (flag) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : null;
};
const DAYS = Number(argVal("--days") || 7);
const END = argVal("--end") ? new Date(`${argVal("--end")}T23:59:59Z`) : new Date();
const START = new Date(END.getTime() - DAYS * 86400000);
/** Live this long with zero units → pause candidate. */
const PAUSE_AFTER_DAYS = 14;

const GARMENT = { TR3008: "Tri-blend tank", "1822GD": "Crop tank", HF07: "Crewneck", "8394": "Bikini panty", "8390": "Thong" };

function shopifyConfig() {
  const env = fs.readFileSync(path.join(__dirname, "..", ".env.rally-dash"), "utf8");
  const read = (k) => ((env.match(new RegExp(`^${k}=(.+)$`, "m")) || [])[1] || "").trim().replace(/^"|"$/g, "");
  return { store: read("SHOPIFY_STORE").replace(/\.myshopify\.com$/, ""), token: read("SHOPIFY_ACCESS_TOKEN") };
}

async function gql(cfg, query, variables = {}) {
  const r = await fetch(`https://${cfg.store}.myshopify.com/admin/api/2024-10/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": cfg.token },
    body: JSON.stringify({ query, variables }),
  }).then((x) => x.json());
  if (r.errors) throw new Error(JSON.stringify(r.errors).slice(0, 300));
  return r.data;
}

const numericId = (gidOrId) => String(gidOrId || "").split("/").pop();
const money = (n) => `$${Number(n || 0).toFixed(2)}`;

async function fetchOrders(cfg) {
  const out = [];
  let after = null;
  const q = `query($q: String!, $after: String) {
    orders(first: 100, after: $after, query: $q) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name createdAt displayFinancialStatus
        customer { numberOfOrders }
        totalPriceSet { shopMoney { amount } }
        totalRefundedSet { shopMoney { amount } }
        lineItems(first: 50) { nodes { sku quantity discountedTotalSet { shopMoney { amount } } product { id } } }
      }
    }
  }`;
  const filter = `created_at:>=${START.toISOString()} created_at:<=${END.toISOString()}`;
  for (;;) {
    const d = await gql(cfg, q, { q: filter, after });
    out.push(...d.orders.nodes);
    if (!d.orders.pageInfo.hasNextPage) break;
    after = d.orders.pageInfo.endCursor;
  }
  return out;
}

async function fetchActiveShopifyProductIds(cfg) {
  const ids = new Set();
  let after = null;
  const q = `query($after: String) { products(first: 250, after: $after, query: "status:active") { pageInfo { hasNextPage endCursor } nodes { id publishedAt } } }`;
  for (;;) {
    const d = await gql(cfg, q, { after });
    d.products.nodes.forEach((n) => ids.add(numericId(n.id)));
    if (!d.products.pageInfo.hasNextPage) break;
    after = d.products.pageInfo.endCursor;
  }
  return ids;
}

function rollup(rows, keyFn) {
  const m = new Map();
  for (const r of rows) {
    const k = keyFn(r) || "—";
    const cur = m.get(k) || { units: 0, revenue: 0, orders: new Set() };
    cur.units += r.quantity;
    cur.revenue += r.revenue;
    cur.orders.add(r.orderName);
    m.set(k, cur);
  }
  return [...m.entries()].sort((a, b) => b[1].revenue - a[1].revenue);
}

function rollupTable(title, rows, keyFn, liveCounts) {
  const entries = rollup(rows, keyFn);
  const lines = [`**${title}**`, "", "| | Live designs | Units | Revenue | Revenue / live design |", "|---|---|---|---|---|"];
  const keys = new Set([...entries.map(([k]) => k), ...Object.keys(liveCounts || {})]);
  const byKey = new Map(entries);
  [...keys]
    .map((k) => [k, byKey.get(k) || { units: 0, revenue: 0 }, (liveCounts || {})[k] || 0])
    .sort((a, b) => b[1].revenue - a[1].revenue || b[2] - a[2])
    .forEach(([k, v, live]) => lines.push(`| ${k} | ${live} | ${v.units} | ${money(v.revenue)} | ${live ? money(v.revenue / live) : "—"} |`));
  return lines.join("\n");
}

(async () => {
  const cfg = shopifyConfig();

  const [designsSnap, productsSnap, variantsSnap] = await Promise.all([
    db.collection("designs").where("teamId", "in", ["rally_brand", "city_brand"]).get(),
    db.collection("rp_products").get(),
    db.collectionGroup("variants").get(),
  ]);

  const designById = new Map(designsSnap.docs.map((d) => [d.id, { id: d.id, ...d.data() }]));
  const productById = new Map();
  const productByShopifyId = new Map();
  for (const p of productsSnap.docs) {
    const x = { id: p.id, ...p.data() };
    const design = designById.get(x.designId) || null;
    x._design = design;
    x._learning = resolveLearningForDesign(design);
    x._garment = GARMENT[x.blankStyleCode] || x.blankStyleCode || "—";
    productById.set(p.id, x);
    const sid = x.shopify && (x.shopify.productId || x.shopify.shopifyProductId);
    if (sid) productByShopifyId.set(numericId(sid), x);
  }
  const variantBySku = new Map();
  for (const v of variantsSnap.docs) {
    const parent = v.ref.parent.parent;
    if (!parent || v.ref.parent.parent.parent.id !== "rp_products") continue;
    const x = v.data();
    if (x.sku) variantBySku.set(x.sku, { productId: parent.id, color: (x.optionValues && x.optionValues.color) || null });
  }

  const [orders, activeIds] = await Promise.all([fetchOrders(cfg), fetchActiveShopifyProductIds(cfg)]);
  const liveProducts = [...productByShopifyId.entries()].filter(([sid]) => activeIds.has(sid)).map(([, p]) => p);

  const rows = [];
  let unmatchedUnits = 0;
  for (const o of orders) {
    for (const li of o.lineItems.nodes) {
      const v = li.sku ? variantBySku.get(li.sku) : null;
      const product = v ? productById.get(v.productId) : productByShopifyId.get(numericId(li.product && li.product.id));
      if (!product) {
        unmatchedUnits += li.quantity;
        continue;
      }
      const L = product._learning || {};
      rows.push({
        orderName: o.name,
        quantity: li.quantity,
        revenue: Number(li.discountedTotalSet.shopMoney.amount),
        product,
        color: (v && v.color) || "—",
        bucket: L.testBucket ? TEST_BUCKETS[L.testBucket] : "Unclassified",
        sport: L.sport || product.sportCode || "Multi / none",
        style: L.creativeStyle || "—",
        cheek: L.cheekLevel != null ? `Cheek ${L.cheekLevel}` : "—",
        role: L.heroRole || "—",
      });
    }
  }

  const revenue = orders.reduce((s, o) => s + Number(o.totalPriceSet.shopMoney.amount), 0);
  const refunded = orders.reduce((s, o) => s + Number(o.totalRefundedSet.shopMoney.amount), 0);
  const returning = orders.filter((o) => o.customer && Number(o.customer.numberOfOrders) > 1).length;
  const units = rows.reduce((s, r) => s + r.quantity, 0);

  const liveDesignCount = (keyFn) => {
    const seen = new Map();
    for (const p of liveProducts) {
      const k = keyFn(p) || "—";
      if (!seen.has(k)) seen.set(k, new Set());
      seen.get(k).add(p.designId);
    }
    return Object.fromEntries([...seen.entries()].map(([k, s]) => [k, s.size]));
  };
  const Lof = (p) => p._learning || {};

  const byDesign = rollup(rows, (r) => (r.product._design ? r.product._design.name.replace(/^Rally /, "") : r.product.name));
  const soldDesignIds = new Set(rows.map((r) => r.product.designId));
  const liveDesignIds = [...new Set(liveProducts.map((p) => p.designId))];
  const now = END.getTime();
  const pauseCandidates = liveDesignIds
    .map((id) => designById.get(id))
    .filter(Boolean)
    .filter((d) => !soldDesignIds.has(d.id))
    .filter((d) => {
      const published = liveProducts.filter((p) => p.designId === d.id).map((p) => (p.launchUpdatedAt && p.launchUpdatedAt.toMillis ? p.launchUpdatedAt.toMillis() : now));
      return published.length && now - Math.min(...published) >= PAUSE_AFTER_DAYS * 86400000;
    });
  const unclassifiedLive = liveProducts.filter((p) => !p._learning);

  const md = [];
  const endLabel = END.toISOString().slice(0, 10);
  md.push(`# Rally Weekly Learning Report — week ending ${endLabel}`);
  md.push("");
  md.push(`Window: ${START.toISOString().slice(0, 10)} → ${endLabel} (${DAYS} days) · Generated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`);
  md.push("");
  md.push("> **How to read this:** a design that underperforms nationally but catches fire in one city is a signal. Clicks without purchases is a signal. A quiet line with repeat buyers is a signal. The goal is faster learning, not more products.");
  md.push("");
  md.push(`**Store:** ${liveProducts.length} live products (${liveDesignIds.length} designs) · ${orders.length} orders · ${units} units · ${money(revenue)} revenue · ${money(refunded)} refunded · ${orders.length ? `${Math.round((returning / orders.length) * 100)}% returning customers` : "—"} · AOV ${orders.length ? money(revenue / orders.length) : "—"}`);
  if (liveProducts.length === 0) {
    md.push("");
    md.push("**Pre-launch:** no products are active on Shopify yet. Sections below show structure only; the first real report runs the Monday after go-live.");
  }
  if (!CHEEK_SCALE_CALIBRATED) {
    md.push("");
    md.push("_Cheek levels are provisional until Jenna calibrates the 1–5 scale._");
  }

  md.push("\n## 1. What got attention?\n");
  md.push("_Awaiting GA4 access_ — impressions, reach, product-page views, and click-through by product/source land here once analytics credentials are connected. Social shares/saves/comments: paste weekly until API access is worth wiring.");

  md.push("\n## 2. What converted?\n");
  if (byDesign.length) {
    md.push("| Design | Units | Revenue | Orders |", "|---|---|---|---|");
    byDesign.slice(0, 15).forEach(([k, v]) => md.push(`| ${k} | ${v.units} | ${money(v.revenue)} | ${v.orders.size} |`));
  } else {
    md.push("No purchases in this window.");
  }
  md.push("");
  md.push("_Add-to-cart, checkout-start, and conversion rates need session data (GA4)._");
  if (unmatchedUnits) md.push(`\n⚠️ ${unmatchedUnits} unit(s) sold on products the pipeline doesn't know (legacy or manually created).`);

  md.push("\n## 3. What created conversation or community?\n");
  md.push("_Awaiting Klaviyo API key (email/SMS signups by source) and post-purchase survey export._ Survey questions to report: female self-purchase %, **would you send this to a friend?**, **did other women ask where it came from?**");

  md.push("\n## 4. What's winning?\n");
  md.push(rollupTable("By test bucket", rows, (r) => r.bucket, liveDesignCount((p) => (Lof(p).testBucket ? TEST_BUCKETS[Lof(p).testBucket] : "Unclassified"))));
  md.push("");
  md.push(rollupTable("By sport", rows, (r) => r.sport, liveDesignCount((p) => Lof(p).sport || p.sportCode || "Multi / none")));
  md.push("");
  md.push(rollupTable("By garment", rows, (r) => r.product._garment, liveDesignCount((p) => p._garment)));
  md.push("");
  md.push(rollupTable("By creative style", rows, (r) => r.style, liveDesignCount((p) => Lof(p).creativeStyle || "—")));
  md.push("");
  md.push(rollupTable("By cheek level", rows, (r) => r.cheek, liveDesignCount((p) => (Lof(p).cheekLevel != null ? `Cheek ${Lof(p).cheekLevel}` : "—"))));
  md.push("");
  md.push(rollupTable("Hero vs catalog", rows, (r) => r.role, liveDesignCount((p) => Lof(p).heroRole || "—")));
  md.push("");
  const colorRows = rollup(rows, (r) => r.color);
  md.push("**By garment color**", "", "| Color | Units | Revenue |", "|---|---|---|");
  (colorRows.length ? colorRows : [["—", { units: 0, revenue: 0 }]]).forEach(([k, v]) => md.push(`| ${k} | ${v.units} | ${money(v.revenue)} |`));
  md.push("");
  md.push("_Team/city and geography (ship-to region) slice in once there are orders to read; city designs are classified under Team / city-specific above._");

  md.push("\n## 5. Next week: make · test · pause · kill\n");
  md.push("_Suggestions from the rules below — humans decide._");
  md.push("");
  md.push("| Call | Designs | Rule |", "|---|---|---|");
  const top = byDesign.slice(0, 3).map(([k]) => k);
  md.push(`| **Make** (expand to new garment/color) | ${top.length ? top.join(" · ") : "—"} | Top 3 by revenue this window |`);
  md.push(`| **Test** | ${unclassifiedLive.length ? `${unclassifiedLive.length} unclassified live product(s) — classify first` : "Next wave from the curation sheet"} | New concepts + anything without learning tags |`);
  md.push(`| **Pause** | ${pauseCandidates.length ? pauseCandidates.map((d) => d.name.replace(/^Rally /, "")).join(" · ") : "—"} | Live ≥${PAUSE_AFTER_DAYS} days, zero units |`);
  md.push(`| **Kill** | — | Human call only: paused two weeks running with no attention signal |`);

  md.push("\n## Economics\n");
  md.push(`Revenue ${money(revenue)} · refunds ${money(refunded)}. _Contribution margin needs per-unit fulfillment costs from the print partner._`);

  const outDir = path.join(__dirname, "..", "..", "reports", "weekly");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${endLabel}.md`);
  fs.writeFileSync(outPath, md.join("\n") + "\n");
  console.log(`Report written: ${outPath}`);
  console.log(`live=${liveProducts.length} orders=${orders.length} units=${units} unmatchedUnits=${unmatchedUnits} unclassifiedLive=${unclassifiedLive.length}`);
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
