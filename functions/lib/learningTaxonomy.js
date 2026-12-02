"use strict";

/**
 * Launch learning taxonomy (Jenna's 60-day learning plan, 2026-09-09).
 *
 * Single source of truth for the per-DESIGN learning dimensions the weekly report
 * slices by. Bucket / cheek / style / hero role are properties of the line, not of a
 * garment, so they are keyed by designFamily and stamped onto both `designs` and
 * `rp_products` as a `learning` cache. Garment, color, price, and team/city are
 * derived from the product itself at report time.
 *
 * These are INTERNAL analysis fields — never Shopify tags (shoppers browse by
 * desire; the report analyzes by taxonomy).
 *
 * cheekLevel is PROVISIONAL (1 = no charge … 5 = maximum) until Jenna calibrates the
 * scale with one anchor line per level; `CHEEK_SCALE_CALIBRATED` flips then.
 */

const TEST_BUCKETS = {
  lucky_ritual: "Lucky / ritual",
  knowledge_confidence: "Sports knowledge / confidence",
  flirty_cheeky: "Flirty / cheeky",
  fan_behavior_gameday: "Fan behavior / game-day life",
  team_city: "Team / city-specific",
  simple_wearable: "Simple wearable",
  conversation_starter: "Conversation starter",
};

const CREATIVE_STYLES = ["one_liner", "two_beat", "stacked_list", "franchise", "one_word", "parenthetical", "wordmark", "initials"];

/** hero = campaign/homepage-eligible · catalog = sells, never the face · held = not in launch set */
const HERO_ROLES = ["hero", "catalog", "held"];

const CHEEK_SCALE_CALIBRATED = false;

const entry = (testBucket, cheekLevel, creativeStyle, heroRole, sport = null) => ({
  testBucket,
  cheekLevel,
  creativeStyle,
  heroRole,
  sport,
});

/** Keyed by designFamily (the filename token). */
const REGISTRY = {
  notluck: entry("lucky_ritual", 2, "two_beat", "hero"),
  rubforlu: entry("lucky_ritual", 3, "parenthetical", "hero"),
  comesoff: entry("lucky_ritual", 3, "one_liner", "hero"),

  fluentfb: entry("knowledge_confidence", 1, "franchise", "hero", "FOOTBALL"),
  fluentbs: entry("knowledge_confidence", 1, "franchise", "hero", "BASEBALL"),
  fluentbk: entry("knowledge_confidence", 1, "franchise", "hero", "BASKETBALL"),
  fluenthk: entry("knowledge_confidence", 1, "franchise", "hero", "HOCKEY"),
  kmbaseball: entry("knowledge_confidence", 1, "franchise", "hero", "BASEBALL"),
  kmfootball: entry("knowledge_confidence", 1, "franchise", "hero", "FOOTBALL"),
  kmbasket: entry("knowledge_confidence", 1, "franchise", "hero", "BASKETBALL"),
  kmhockey: entry("knowledge_confidence", 1, "franchise", "hero", "HOCKEY"),
  kmsoccer: entry("knowledge_confidence", 1, "franchise", "hero", "SOCCER"),
  womsplbb: entry("knowledge_confidence", 1, "franchise", "hero", "BASEBALL"),
  womsplfb: entry("knowledge_confidence", 1, "franchise", "hero", "FOOTBALL"),

  drinkson: entry("flirty_cheeky", 2, "two_beat", "hero"),
  hotgirls: entry("flirty_cheeky", 3, "one_liner", "catalog"),
  knowball: entry("flirty_cheeky", 3, "stacked_list", "held"),
  kisscam: entry("flirty_cheeky", 3, "two_beat", "held"),
  baddiebb: entry("flirty_cheeky", 3, "one_word", "held", "BASEBALL"),
  baddiefb: entry("flirty_cheeky", 3, "one_word", "held", "FOOTBALL"),
  fantasy: entry("flirty_cheeky", 4, "two_beat", "held", "FOOTBALL"),
  flowers: entry("flirty_cheeky", 4, "two_beat", "held"),
  droptd: entry("flirty_cheeky", 5, "one_liner", "held", "FOOTBALL"),
  drophr: entry("flirty_cheeky", 5, "one_liner", "held", "BASEBALL"),

  parlayhi: entry("fan_behavior_gameday", 1, "two_beat", "hero"),
  parlayqu: entry("fan_behavior_gameday", 1, "one_word", "held"),
  tailgate: entry("fan_behavior_gameday", 2, "stacked_list", "catalog"),
  baddecfb: entry("fan_behavior_gameday", 2, "franchise", "catalog", "FOOTBALL"),
  baddecbs: entry("fan_behavior_gameday", 2, "franchise", "catalog", "BASEBALL"),
  baddechk: entry("fan_behavior_gameday", 2, "franchise", "catalog", "HOCKEY"),

  askme: entry("conversation_starter", 2, "two_beat", "hero"),
  mansplain: entry("conversation_starter", 1, "two_beat", "hero"),

  pillows: entry("team_city", 2, "one_word", "catalog"),
};

let manifest = null;
function loadManifest() {
  if (manifest) return manifest;
  try {
    manifest = require("../scripts/drop1Manifest");
  } catch (_) {
    manifest = { COLORWAYS: [], CITIES: [] };
  }
  return manifest;
}

/**
 * Resolve learning dims for a design. Registry first; then structural fallbacks for
 * the families that are generated in bulk (Rally colorways, city names/initials).
 * Returns null when a design is unclassified — the report surfaces those instead of
 * silently bucketing them.
 *
 * @param {{ designFamily?: string|null, teamId?: string|null }} design
 */
function resolveLearningForDesign(design) {
  if (!design) return null;
  const fam = String(design.designFamily || "").trim().toLowerCase();
  if (fam && REGISTRY[fam]) {
    return { ...REGISTRY[fam], designFamily: fam, source: "registry" };
  }
  const { COLORWAYS = [], CITIES = [] } = loadManifest();
  const teamId = String(design.teamId || "").trim();
  if (teamId === "city_brand" || CITIES.some((c) => c.nameToken === fam || c.initToken === fam)) {
    const isInitials = CITIES.some((c) => c.initToken === fam);
    return {
      ...entry("team_city", 1, isInitials ? "initials" : "wordmark", "catalog"),
      designFamily: fam || null,
      source: "structural_city",
    };
  }
  if (teamId === "rally_brand" && COLORWAYS.some((c) => String(c.token || "").toLowerCase() === fam)) {
    return { ...entry("simple_wearable", 1, "wordmark", "catalog"), designFamily: fam, source: "structural_colorway" };
  }
  return null;
}

module.exports = {
  TEST_BUCKETS,
  CREATIVE_STYLES,
  HERO_ROLES,
  CHEEK_SCALE_CALIBRATED,
  REGISTRY,
  resolveLearningForDesign,
};
