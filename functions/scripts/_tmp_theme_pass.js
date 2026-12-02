/**
 * Bold-type theme pass on live theme 136373600300 ("Updated copy of Colorblock").
 * Surgical edits only; originals backed up in scratchpad/theme_backup/.
 * Typography: Playfair/Poppins -> Helvetica bold headings + uppercase CSS.
 * Homepage: launch-voice hero, New Drop featured collection, stale sections disabled.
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
  // --- settings_data.json ---
  const settings = JSON.parse(await getAsset("config/settings_data.json"));
  const c = settings.current;
  console.log("BEFORE:", c.type_header_font, "/", c.type_body_font, "scale", c.heading_scale);
  c.type_header_font = "helvetica_n7";
  c.type_body_font = "helvetica_n4";
  c.heading_scale = 130;
  c.brand_headline = "Made for the fan, not the fan's girlfriend.";
  const css = settings.platform_customizations && Array.isArray(settings.platform_customizations.custom_css)
    ? settings.platform_customizations.custom_css
    : [];
  const RULES = [
    "h1, h2, h3, .h0, .h1, .h2, .h3 {text-transform: uppercase; letter-spacing: 0.01em; font-weight: 700;}",
    ".button {text-transform: uppercase; font-weight: 700; letter-spacing: 0.08em;}",
    ".header__menu-item {text-transform: uppercase; font-weight: 700;}",
  ];
  for (const rule of RULES) if (!css.includes(rule)) css.push(rule);
  settings.platform_customizations = { ...(settings.platform_customizations || {}), custom_css: css };
  const r1 = await putAsset("config/settings_data.json", JSON.stringify(settings));
  console.log("PUT settings_data:", r1.status, r1.status !== 200 ? JSON.stringify(r1.body).slice(0, 300) : "ok");

  // --- templates/index.json ---
  const index = JSON.parse(await getAsset("templates/index.json"));
  const s = index.sections;
  // Hero: launch voice, biggest type
  s.rich_text_8qk9yb.blocks.heading_rDpQe3.settings.heading = "For women who know ball.";
  s.rich_text_8qk9yb.blocks.heading_rDpQe3.settings.heading_size = "h0";
  s.rich_text_8qk9yb.blocks.text_KjrL3T.disabled = false;
  s.rich_text_8qk9yb.blocks.text_KjrL3T.settings.text = "<p>Bold type. Deadpan verdicts. No logos, no permission.</p>";
  // Featured collection: New Drop replaces stale CFP collection
  s["featured-collection"].settings.title = "New Drop";
  s["featured-collection"].settings.collection = "new-drop";
  // Stale old-brand sections off (reversible)
  s.featured_collection_qaNRNU.disabled = true; // "Find Your Football Swag"
  s.collage.disabled = true; // legacy product imagery
  const r2 = await putAsset("templates/index.json", JSON.stringify(index));
  console.log("PUT index.json:", r2.status, r2.status !== 200 ? JSON.stringify(r2.body).slice(0, 300) : "ok");

  // save post-edit copies next to backups
  const DIR = "/private/tmp/claude-501/-Users-gregfielding-Projects-Rally-Dashboard/65fc3484-cd64-45de-995a-3730e050b8b5/scratchpad/theme_backup";
  fs.writeFileSync(DIR + "/config__settings_data.AFTER.json", JSON.stringify(settings, null, 2));
  fs.writeFileSync(DIR + "/templates__index.AFTER.json", JSON.stringify(index, null, 2));
  process.exit(r1.status === 200 && r2.status === 200 ? 0 : 1);
})().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
