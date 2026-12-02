/**
 * Follow-up theme fixes from Greg's live-screenshot review:
 * 1. Hide New Drop featured-collection until products sync (placeholder cards were rendering live).
 * 2. Black buttons: scheme-1 button/shadow -> #111111 (was shop.brand pink).
 */
const fs = require("fs");
const env = fs.readFileSync(__dirname + "/../.env.rally-dash", "utf8");
const store = (env.match(/^SHOPIFY_STORE=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "").replace(/\.myshopify\.com$/, "");
const token = (env.match(/^SHOPIFY_ACCESS_TOKEN=(.+)$/m) || [])[1].trim().replace(/^"|"$/g, "");
const H = { "Content-Type": "application/json", "X-Shopify-Access-Token": token };
const THEME = 136373600300;
const getAsset = async (key) => {
  const r = await fetch(`https://${store}.myshopify.com/admin/api/2024-01/themes/${THEME}/assets.json?asset[key]=${encodeURIComponent(key)}`, { headers: H }).then((x) => x.json());
  return r.asset.value;
};
const putAsset = async (key, value) => {
  const r = await fetch(`https://${store}.myshopify.com/admin/api/2024-01/themes/${THEME}/assets.json`, { method: "PUT", headers: H, body: JSON.stringify({ asset: { key, value } }) });
  return { status: r.status, body: await r.json().catch(() => null) };
};

(async () => {
  const index = JSON.parse(await getAsset("templates/index.json"));
  index.sections["featured-collection"].disabled = true; // re-enable after first product sync
  const r1 = await putAsset("templates/index.json", JSON.stringify(index));
  console.log("PUT index.json (New Drop section hidden):", r1.status);

  const settings = JSON.parse(await getAsset("config/settings_data.json"));
  const s1 = settings.current.color_schemes["scheme-1"].settings;
  console.log("scheme-1 before:", JSON.stringify({ button: s1.button, shadow: s1.shadow }));
  s1.button = "#111111";
  s1.shadow = "#111111";
  const r2 = await putAsset("config/settings_data.json", JSON.stringify(settings));
  console.log("PUT settings_data (black buttons):", r2.status);
  process.exit(r1.status === 200 && r2.status === 200 ? 0 : 1);
})().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
