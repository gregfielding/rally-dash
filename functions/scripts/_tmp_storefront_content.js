/**
 * Storefront content build (user-approved): 3 pages + header/footer menu rewrite.
 * Idempotent: skips pages whose handle exists; menu updates are full replacements.
 */
const fs = require("fs");
const env = fs.readFileSync(__dirname + "/../.env.rally-dash", "utf8");
const store = (env.match(/^SHOPIFY_STORE=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "").replace(/\.myshopify\.com$/, "");
const token = (env.match(/^SHOPIFY_ACCESS_TOKEN=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "");
const H = { "Content-Type": "application/json", "X-Shopify-Access-Token": token };
const gql = async (q, variables) => {
  const r = await fetch(`https://${store}.myshopify.com/admin/api/2024-10/graphql.json`, { method: "POST", headers: H, body: JSON.stringify({ query: q, variables }) });
  return r.json();
};
const rest = async (method, p, body) => {
  const r = await fetch(`https://${store}.myshopify.com/admin/api/2024-01/${p}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
};

const PAGES = [
  {
    handle: "about",
    title: "About Rally",
    body_html: [
      "<p>Rally started with a question we got tired of answering.</p>",
      "<p><strong>&ldquo;Do you even watch?&rdquo;</strong></p>",
      "<p>We watch. We know ball. We have opinions about the bullpen. And every piece of women&rsquo;s fan gear we could find was a sized-down men&rsquo;s shirt with a worse joke on it.</p>",
      "<p>So we fixed it.</p>",
      "<p>Rally Panties makes apparel and intimates for women who are actually fans &mdash; not the fan&rsquo;s girlfriend. Bold type. Deadpan verdicts. The joke is for you. He can catch up.</p>",
      "<p>No team logos. No licenses. No permission needed. Your city and your colors are yours.</p>",
      "<p>Everything is printed on premium made-in-USA blanks, to order, in the colors you actually wear.</p>",
      "<p><strong>Wear the proof.</strong></p>",
    ].join("\n"),
  },
  {
    handle: "faq",
    title: "FAQ",
    body_html: [
      "<h3>Are these official team products?</h3>",
      "<p>No. Nothing here is affiliated with any league or team. No logos, no team names &mdash; your city and your colors are yours. That&rsquo;s the point.</p>",
      "<h3>What are the garments?</h3>",
      "<p>Los Angeles Apparel blanks, made in USA. Tanks, crop tanks, crewneck sweatshirts, panties, and thongs. Fabric details live on each product page.</p>",
      "<h3>How do sizes run?</h3>",
      "<p>True to size on the tanks and crewnecks. The garment-dye crop tank runs boxy and cropped &mdash; size up if you want length. Size charts are on every product page.</p>",
      "<h3>How is it printed?</h3>",
      "<p>Each piece is printed to order. No warehouse of regrettable inventory, no fading transfers.</p>",
      "<h3>When will it ship?</h3>",
      "<p>Printed to order takes 2&ndash;5 business days, then US shipping is 3&ndash;7. Full details in <a href=\"/pages/shipping-returns\">Shipping &amp; Returns</a>.</p>",
      "<h3>Can I return it?</h3>",
      "<p>Apparel: 30 days, unworn and unwashed. Intimates: final sale, for the obvious hygiene reasons. Misprints and defects are replaced free. Details in <a href=\"/pages/shipping-returns\">Shipping &amp; Returns</a>.</p>",
      "<h3>My question isn&rsquo;t here.</h3>",
      "<p><a href=\"/pages/contact\">Ask us.</a> A real person reads it.</p>",
    ].join("\n"),
  },
  {
    handle: "shipping-returns",
    title: "Shipping & Returns",
    body_html: [
      "<h3>Production</h3>",
      "<p>Every piece is printed to order. Production takes 2&ndash;5 business days before your order ships.</p>",
      "<h3>Shipping</h3>",
      "<p>US shipping takes 3&ndash;7 business days after production. You&rsquo;ll get tracking by email the moment it ships. US only for now.</p>",
      "<h3>Returns &amp; exchanges</h3>",
      "<p><strong>Apparel</strong> (tanks, crop tanks, crewnecks): returnable within 30 days of delivery &mdash; unworn, unwashed, tags on.</p>",
      "<p><strong>Intimates</strong> (panties, thongs): final sale, for hygiene reasons. We know you understand.</p>",
      "<p><strong>Misprints and defects</strong>: replaced free. Send a photo through the <a href=\"/pages/contact\">contact page</a> within 30 days and we&rsquo;ll make it right.</p>",
      "<h3>How to start a return</h3>",
      "<p>Use the <a href=\"/pages/contact\">contact page</a> with your order number. No forms, no portal maze.</p>",
    ].join("\n"),
  },
];

(async () => {
  // 1. Pages (skip existing handles)
  const existing = await rest("GET", "pages.json?limit=250");
  const byHandle = Object.fromEntries((existing.body.pages || []).map((p) => [p.handle, p]));
  const pageIds = {};
  for (const pg of PAGES) {
    if (byHandle[pg.handle]) {
      pageIds[pg.handle] = byHandle[pg.handle].id;
      console.log(`PAGE exists, skipping: ${pg.handle} (id ${byHandle[pg.handle].id})`);
      continue;
    }
    const res = await rest("POST", "pages.json", { page: { title: pg.title, handle: pg.handle, body_html: pg.body_html, published: true } });
    if (res.status === 201) {
      pageIds[pg.handle] = res.body.page.id;
      console.log(`PAGE created: ${pg.handle} (id ${res.body.page.id})`);
    } else {
      console.log(`PAGE FAILED ${pg.handle}:`, res.status, JSON.stringify(res.body).slice(0, 200));
    }
  }
  const contactId = byHandle["contact"] ? byHandle["contact"].id : null;
  const qualityId = byHandle["rally-panties-quality-and-core-values"] ? byHandle["rally-panties-quality-and-core-values"].id : null;

  // 2. Collection GIDs by handle
  const handles = ["new-drop", "theme-know-ball", "theme-gameday", "theme-after-dark", "theme-lucky", "theme-city"];
  const colGid = {};
  for (const h of handles) {
    const r = await gql(`{ collections(first: 1, query: "handle:${h}") { nodes { id handle } } }`);
    const node = r.data && r.data.collections.nodes[0];
    if (node && node.handle === h) colGid[h] = node.id;
    else console.log(`COLLECTION NOT FOUND: ${h}`);
  }
  console.log("COLLECTION GIDS resolved:", Object.keys(colGid).length, "/", handles.length);
  if (Object.keys(colGid).length !== handles.length) { console.log("ABORT: missing collections"); process.exit(1); }

  // 3. Header menu rewrite (main-navigation)
  const MENU_MUT = `mutation($id: ID!, $title: String!, $items: [MenuItemUpdateInput!]!) {
    menuUpdate(id: $id, title: $title, items: $items) {
      menu { handle items { title url } }
      userErrors { field message }
    }
  }`;
  const headerItems = [
    { title: "New Drop", type: "COLLECTION", resourceId: colGid["new-drop"] },
    { title: "Know Ball", type: "COLLECTION", resourceId: colGid["theme-know-ball"] },
    { title: "Gameday", type: "COLLECTION", resourceId: colGid["theme-gameday"] },
    { title: "After Dark", type: "COLLECTION", resourceId: colGid["theme-after-dark"] },
    { title: "The Lucky Collection", type: "COLLECTION", resourceId: colGid["theme-lucky"] },
    { title: "City", type: "COLLECTION", resourceId: colGid["theme-city"] },
    { title: "Shop All", type: "HTTP", url: "/collections/all" },
  ];
  const h1 = await gql(MENU_MUT, { id: "gid://shopify/Menu/194615509036", title: "Main Navigation", items: headerItems });
  const he = h1.data && h1.data.menuUpdate;
  console.log("HEADER MENU:", he && he.userErrors.length === 0 ? he.menu.items.map((i) => i.title).join(" · ") : JSON.stringify((he && he.userErrors) || h1.errors).slice(0, 300));

  // 4. Footer menu rewrite
  const footerItems = [
    { title: "About Rally", type: "PAGE", resourceId: `gid://shopify/Page/${pageIds["about"]}` },
    { title: "FAQ", type: "PAGE", resourceId: `gid://shopify/Page/${pageIds["faq"]}` },
    { title: "Shipping & Returns", type: "PAGE", resourceId: `gid://shopify/Page/${pageIds["shipping-returns"]}` },
    contactId ? { title: "Contact", type: "PAGE", resourceId: `gid://shopify/Page/${contactId}` } : null,
    qualityId ? { title: "Quality & Core Values", type: "PAGE", resourceId: `gid://shopify/Page/${qualityId}` } : null,
    { title: "Brand Ambassadors", type: "HTTP", url: "https://af.uppromote.com/0c1d2c-80/register" },
  ].filter(Boolean);
  const f1 = await gql(MENU_MUT, { id: "gid://shopify/Menu/194577104940", title: "Footer menu", items: footerItems });
  const fe = f1.data && f1.data.menuUpdate;
  console.log("FOOTER MENU:", fe && fe.userErrors.length === 0 ? fe.menu.items.map((i) => i.title).join(" · ") : JSON.stringify((fe && fe.userErrors) || f1.errors).slice(0, 300));

  // 5. Verify
  const check = await gql(`{ menus(first: 10) { nodes { handle title items { title url } } } }`);
  check.data.menus.nodes.filter((m) => ["main-navigation", "footer"].includes(m.handle)).forEach((m) => {
    console.log(`\nVERIFY [${m.handle}]`);
    m.items.forEach((i) => console.log(`   ${i.title} -> ${i.url}`));
  });
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
