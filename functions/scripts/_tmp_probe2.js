const fs = require("fs");
const env = fs.readFileSync(__dirname + "/../.env.rally-dash", "utf8");
const store = (env.match(/^SHOPIFY_STORE=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "").replace(/\.myshopify\.com$/, "");
const token = (env.match(/^SHOPIFY_ACCESS_TOKEN=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "");
const H = { "Content-Type": "application/json", "X-Shopify-Access-Token": token };
async function gql(v, q) { const r = await fetch(`https://${store}.myshopify.com/admin/api/${v}/graphql.json`, { method: "POST", headers: H, body: JSON.stringify({ query: q }) }); return r.json(); }
async function rest(p) { const r = await fetch(`https://${store}.myshopify.com/admin/api/2024-01/${p}`, { headers: H }); return { status: r.status, body: await r.json().catch(() => null) }; }
(async () => {
  const menus = await gql("2024-10", `{ menus(first: 15) { nodes { id handle title items { id title url } } } }`);
  if (menus.errors) console.log("MENUS ERR", JSON.stringify(menus.errors).slice(0, 150));
  else menus.data.menus.nodes.forEach((m) => console.log(`MENU [${m.handle}] "${m.title}" id=${m.id}\n   ${m.items.map((i) => `${i.title} -> ${i.url}`).join("\n   ")}`));
  const pages = await rest("pages.json?limit=50");
  console.log("PAGES:", pages.status === 200 ? pages.body.pages.map((p) => `[${p.handle}] ${p.title}`).join(" · ") || "(none)" : pages.status);
  const themes = await rest("themes.json");
  console.log("THEMES:", themes.status === 200 ? themes.body.themes.map((t) => `${t.name}${t.role === "main" ? " (LIVE)" : ""}`).join(", ") : themes.status);
  const cols = await rest("smart_collections.json?limit=50");
  console.log("SMART COLLECTIONS:", cols.status === 200 ? cols.body.smart_collections.length : cols.status);
  if (cols.status === 200) cols.body.smart_collections.slice(0, 20).forEach((c) => console.log("  -", c.handle, "|", c.title));
  const custom = await rest("custom_collections.json?limit=20");
  console.log("CUSTOM COLLECTIONS:", custom.status === 200 ? custom.body.custom_collections.map((c) => c.handle).join(", ") || "(none)" : custom.status);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
