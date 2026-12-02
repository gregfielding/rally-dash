# Rally — Launch Master Plan

**Created:** 2026-07-05 · **Owner tags:** [C] = Claude builds/drafts · [G] = Greg decides/does · [C→G] = Claude builds, Greg approves
**Mission:** Drop 1 fully launched — designs generated, products rendered, Shopify storefront live, marketing engine running — then Part 2: virtual model (Amber) decision + build.
**Companion docs:** `RALLY_DROP1_CAPSULE_MANIFEST.md` (copy + blank matrix), `RALLY_RENDER_CORE_UNIFICATION.md` (engine), `RALLY_CONVENTIONS_REFERENCE.md` (filenames/tags).

---

## Phase 1 — Design files (the unlock) 🔥 IN PROGRESS

The typographic pivot makes every design programmatically generatable. No Illustrator in the loop.

- [x] [C] Build `functions/scripts/generate-design-files.js` — SVG→sharp generator (proof mode done; house rules: left-justified stacked copy, curly apostrophes, Genty wordmark)
- [x] [C] Proof renders → [G] APPROVED 2026-07-05 (left-justified confirmed vs Mahogany Mommies reference). Rally wordmark in all 12 colorways goes on every garment type.
- [x] [C] Production manifest → `functions/scripts/drop1Manifest.js` (33 copy designs + 12 colorways; tokens collision-checked at the 8-char SKU segment; every filename validated through the real `parseDesignFilename`)
- [x] [C] Generate full Drop 1 file set → `design_exports/drop1/upload/` — **102 files** (33 copy designs × light/dark + 12 Rally colorways × light/dark/white, drifted hexes recovered from colorway session) + previews + `UPLOAD_CHECKLIST.md`
- [x] [G] Visual pass — PASSED 2026-07-05 (after tone-semantics fix: _light/_dark = the GARMENT the file is used on; Greg caught the inversion). NOTE: orange colorway already in library — skip or replace deliberately
- [x] [C] City line generated (city_brand created): 12 cities × name (crew) + initials (thong) × 3 tones = 72 files. **Full set: 69 designs, 174 files.** [G] veto pass on city list/inks pending
- [x] PHASE 1 COMPLETE — files locked in design_exports/drop1/upload/ + UPLOAD_CHECKLIST.md

## Phase 2 — Blank readiness

- [x] [C] 1822GD FULLY SET UP 2026-07-05 (user-directed): LAA model photos wired for all 6 colors (LAA has NO flat shots — model-photo-only blank; heroes are on-model), chest quads eyeball-estimated per pose (refine in 4-corner editor if drift), SAM masks generated ($0.03), model_front render targets at quad-fill 0.8, renderProfileStatus approved. Proof render verified on Black (HOT GIRLS KNOW BALL). ⚠️ LAA photo licensing check (Phase 8) covers this blank too.
- [ ] [G] Optional: refine 1822GD quads in the 4-corner editor; shoot own photos at the model shoot to replace LAA's
- [ ] [G] Order LAA samples: 1822GD (6 colors), 83001 hot shorts (B/W/Grey)
- [ ] [G] 83001 go/no-go after seam test print (word-gap artwork rule in manifest doc)
- [x] [C] Created `design_teams/city_brand` 2026-07-05 (teamCode CITY; matrix: HF07 crew + 8390 thong, 6 variants each) — [G] authorized
- [ ] [C→G] Add 1822GD (+ 83001 if go) to rally_brand / city_brand productCatalogMatrix
- [ ] [C] Verify all 4-5 blanks resolve correct print sides + render profiles (script sweep)

## Phase 3 — Upload → launch → verify

- [x] [C] **WAVE 2 — Jenna's launch heroes (2026-09-11):** 9 designs uploaded (NOT LUCK · RUB FOR LUCK · COMES OFF · ASK ME · WOMANSPLAIN BB/FB · ANOTHER BEER · PARLAY HIT · DRINKS ON YOU) via atomic create with designFamily=token (the stock commit path would have set family=themeCode → SKU collisions). 21 products spawned, all renders complete, no pipeline errors. Crews deliberately not targeted. Store now 53 staged / 0 active. Curation sheet: RALLY_DROP1_LAUNCH_CURATION.md.
- [x] [C] **Pricing root cause fixed at the Blank (2026-09-11):** TR3008 + 1822GD `defaultPricing.retailPrice` were $25 (spawn copies it into every variant — the July $25-tank bug). Now 28/32; weights set on all 5 blanks (140/160/650/40/30g). Verified: wave 2 spawned parent+variant at the right price.
- [x] [C] **TONE BUG found by visual QA + fixed (2026-09-11):** 1822GD crop tank variants had inverted `preferredArtworkTone` (Black/Reflex Blue → black ink; White/Creme/Sage → white ink) — every crop tank since July rendered wrong-contrast ink; black crop tanks showed NO visible design, including the 11 already in Shopify drafts. 8390 thong `colorFamily` was inverted too. Fixed on both blanks AND all 525 copied product-variant tone fields (product variants override the blank). Pink stays white-ink (house rule). All 19 crop tanks force re-rendered.
- [x] [C] **Crop tank calibration fixes (2026-09-11, found during tone-fix QA):** Creme SAM mask had lost the right third of the cream fabric (low contrast vs backdrop) → silhouette clip cut the ends off text; regenerated with prompt "cream colored crop tank top" (coverage 7.2%→10.1%, zero overshoot vs quad; scored 3 prompts, $0.015). White + Reflex Blue quads overlapped armhole/arm at top-left → refit inside the garment mask (White: 2D fit, 97% area; Reflex Blue: top edge lowered, keeps 100% width because Drop 1 designs are width-limited). Black / Sage / Light Pink verified clean. Method = per-row mask extents vs quad edges — a working prototype of roadmap item "auto-quad calibration". NEXT: re-render Creme/White/Reflex Blue → contact-sheet QA (3 design shapes × 6 colors) → re-sync the 11 July drafts + first-sync wave 2 as DRAFT.
- [x] [G→C] **THONG PRINT SIDE — DECIDED 2026-09-11: FRONT** ([G]: "thongs print on the front"). Switched in 5 code spots (functions pipelineReadiness designPrintSides + resolveDefaultPrintSides style map & category fallback + index.js style registry; client blankProductImagePlan + styleRegistry + defaultPrintSides) and blank data (`supportedRenderViews` ["back"]→["front"]). Both thong products re-rendered front-print (flat front designed; no model-front photo exists) and QA'd; fulfillmentSummary now front_only. Stale back renders purged from 60 variants — incl. `fulfillmentPackage.printFileRefs` (would have sent the partner a back-print file) — and product thumbnails repointed. ⚠️ Cloud functions NOT yet deployed: future thong spawns via onDesignCreated still use the old back-print code until `firebase deploy --only functions`.
- [x] [C] **Crop contact-sheet QA passed 2026-09-11** (3 design shapes × 6 colors): contrast correct on all colors, no clipping after Creme mask + White/Reflex Blue quad fixes. First Shopify DRAFT sync of the fixed set: 32/32 succeeded (11 July crop re-syncs + 21 wave-2 first syncs incl. both thongs).
- [x] [G→C] **Render QA decisions (2026-09-11):** (1) **Light Pink crop tank → black ink** — the house white-on-pink rule is illegible on the pale 1822GD Light Pink; overridden on the blank + 95 product variants (pink panties/thongs keep white ink). (2) **One-line designs ~30% bigger** on crop tanks + thongs — `placementOverrides.front.scaleMultiplier: 1.3` on Comes Off (crop, thong), Hot Girls (crop), Rub For Luck (thong); model-quad fill clamps at 1.0 so crop tanks gain ~25%. (3) **Functions deploy approved + VERIFIED** (onDesignCreated updateTime 17:58:09 UTC, ACTIVE) — future thong spawns print front. Re-render of all 19 crop tanks + both thongs started 17:55 UTC.
- [x] [C] **Thong front print position raised (2026-09-11):** after the 1.3× one-liner bump, RUB FOR LUCK's closing paren touched the right seam on Pink (triangle narrows below y≈0.46). Raised `flat_front.placement.y` 0.46→0.42 on all 5 per-color targets + blank default (White inherits) — more margin for every thong design. Re-rendered + QA'd (Pink/White/Black clear). Learning registry: ASK ME relabeled one_liner→two_beat (it's two lines), backfill re-run. Re-sync cutoffs: `--since 2026-09-11T17:55:08Z --thong-since 2026-09-11T17:58:19Z`.
- [x] [C] **Final QA + DRAFT re-sync (2026-09-11):** crop contact sheet passed again (Light Pink now black ink and legible; one-liners visibly larger; no clipping, correct contrast on all 6 colors). 32/32 DRAFT re-sync jobs succeeded (19 crop tanks, 2 thongs, 11 wave-2 tri-blend/panty). Store: **0 active / 156 drafts**. Everything staged for Drop 1 now has QA-passed imagery on Shopify.
- [x] [C] **LAUNCH BLOCKER found in Shopify verification (2026-09-11): no Size option.** 51 of 53 staged products (all TR3008, 1822GD, HF07, 8394) synced Color-only — one XS variant per color, so shoppers couldn't pick a size and every order would carry the XS SKU. Root cause: spawn copies `blank.shopifyVariantMode` with a `"color"` fallback, and only 8390 had `color_size` set (pre-existing since July; Firestore's 30-variant matrix looked correct). Fix: all 4 blanks → `shopifyVariantMode: "color_size"` + `garmentSizes` XS–XL (confirmed from LA Apparel product JSON; HF07 also offers 2XL/3XL — [G] call, not added). In-place conversion first FAILED on a test product ("Duplicated input value": color mode had copied each color's one Shopify variant id onto all 5 size docs) — no damage, Shopify unchanged; clearing stale variant links fixed it (test crop tank now 30 variants Color × Size, DRAFT, errors cleared). Fan-out: 50/50 conversions succeeded. **Verified on Shopify: all 53 Rally products = Color × Size with the full variant matrix, DRAFT; 0 active storewide.** REMAINING GATES TO GO LIVE — all [G]: reactivate payments · curation pass on RALLY_DROP1_LAUNCH_CURATION.md (🟡 yes/no rows) · Jenna's homepage heroes + cheek-scale calibration.
- [ ] ~~[G] THONG PRINT SIDE — decision needed~~ (superseded above) — 8390 is calibrated for a FRONT print only (flat_front target), but the product image plan routes thongs to BACK (no back calibration, no back quad) → back renders put text on bare skin or nowhere. Options: (a) front print — matches calibration + where thong prints physically fit; renders would be flat-front only (no model-front photo) — needs a small plan change + deploy; (b) back print — needs back-view calibration and realistically a much smaller print on the waistband triangle. **Ask the fulfillment partner where they print thongs.** RUB FOR LUCK + COMES OFF thong products held from Shopify until decided.

- [x] [C] FIRST CATALOG SYNC 2026-07-06: all 32 products (10 TR3008 tanks $28, 11 1822GD crop tanks $32, 10 HF07 crews $69, 1 8394 panty $25) pushed to Shopify as DRAFTS via shopifySyncJobs worker — 0 active storewide. Prices [G]-decided; weights estimated (140/160/650/40g). GOTCHA FIXED: spawn writes a variant-level pricing default that overrides parent pricing in resolveVariantPricing — cleared pricing on all 810 variant docs (parent = single source of truth) and re-synced. TODO [C]: stop spawn from writing variant pricing, wire blank-level price defaults instead. TO GO LIVE [G]: pick printer (Phase 8) + confirm S&R page numbers, then flip status ACTIVE (one command, and re-enable homepage New Drop section).

- [ ] [G] Bulk-upload Drop 1 in waves (tanks+crew first; intimates second; DON'T target 1822GD until Phase 2 done)
- [ ] [C] Post-launch verification sweep per wave: products spawned per identity key, renders written, tags correct (theme/color/garment), zero stuck jobs
- [ ] [C] Fix any launch failures same-day (pattern: timeout/config issues)

## Phase 4 — Claude in the product (API integration)

- [ ] [G] Add `ANTHROPIC_API_KEY` to functions env (same pattern as FAL_API_KEY — never in source)
- [ ] [C] `functions/lib/claudeClient.js` — thin wrapper; `claude-fable-5` for copy, `claude-haiku-4-5` for high-volume QA
- [ ] [C] **Render QA gate**: vision pass on each flatRender before Shopify push (checks: text legible/uncut, correct ink color, placement sane) → writes `qaStatus` + reason to variant; Products UI surfaces failures
- [ ] [C] **PDP copy generator**: callable — product title/description/SEO from taxonomy + design copy, brand-voice prompt (her-voice, anti-Etsy, no team trademarks) → metafields
- [ ] [C] Collection copy generator (same voice) for smart collections
- [ ] [C] **Engine upgrade — displacement-map realism** (replaces Flux Fill for most renders): one-time displacement + shading map per garment photo, then pure Sharp compositing. Zero marginal AI cost, instant, consistent. Prototype on 8394 + TR3008, A/B vs Flux Fill output.

## Phase 5 — Shopify redesign & reconfiguration

- [x] [C→G] Collection architecture drafted 2026-07-05 → `RALLY_SHOPIFY_LAUNCH_ARCHITECTURE.md` (8 shelf themes wired into drop1Manifest + checklist Theme column; nav, PDP template, pricing bands, QA gate). Awaiting [G] approval of §6 items
- [ ] [C] Wire smart-collection automation for new shelves (LEAF_PREFIX families already built)
- [ ] [C→G] PDP template: size guide per blank, fabric copy, brand story block, cross-sell (matching set: tank ↔ panty; SKU color-line recs)
- [x] [C] Nav + brand pages LIVE 2026-07-06 (post scope-upgrade OAuth re-consent; token unchanged): header menu = New Drop · Know Ball · Gameday · After Dark · The Lucky Collection · City · Shop All; footer = About/FAQ/Shipping & Returns/Contact/Quality/Ambassadors; 3 new pages in launch-pack voice. Shipping/returns numbers CONFIRMED by [G] 2026-07-06 (2–5d production, 3–7d US ship, 30-day apparel returns, intimates final sale) — page stands as written.
- [x] [C] Theme pass LIVE 2026-07-06 on "Updated copy of Colorblock": Playfair Display/Poppins → Helvetica Bold headings (helvetica_n7, matches garment artwork) + Helvetica body, heading_scale 100→130, uppercase headings/buttons/nav via platform custom_css; homepage hero → "For women who know ball." + "Bold type. Deadpan verdicts. No logos, no permission."; featured collection → New Drop; stale "Find Your Football Swag" + legacy collage sections DISABLED (not deleted — re-enable in theme editor); footer brand headline → "Made for the fan, not the fan's girlfriend." Backups: scratchpad theme_backup/ (settings_data + index, before/after). Follow-up fixes from [G] screenshot review 2026-07-06: New Drop homepage section DISABLED (empty collection rendered fake "Example product" placeholder cards on live — ⚠️ RE-ENABLE after first product sync), buttons hot-pink → #111111 (scheme-1 button+shadow). Logo: [G] DECIDED 2026-07-06 — keep the original pink script logo (the one feminine counterpoint against the black Helvetica everything). Black Genty candidates benched at design_exports/brand/ if ever wanted. Footer menu links were invisible because the theme's link_list block was disabled — enabled 2026-07-06, all 6 links verified live (section-group edits take ~5 min to propagate through Shopify's cache). REMAINING [G]: restyle Klaviyo footer form Vi3ZNP in Klaviyo's editor (heading "Weekly New Products" is old voice; font/button color are Klaviyo-side, not theme-side)
- [ ] [G] Pricing per blank (margin sheet: [C] drafts from LAA wholesale + print cost)
- [x] [G] ~~Decision: master-brand naming~~ — DECIDED 2026-07-05: brand stays **Rally Panties** (feminine energy)
- [ ] [C→G] Draft→publish QA flow: nothing goes live without render QA pass + copy review
- [ ] [G] **⚠️ REACTIVATE PAYMENTS before go-live** (found 2026-07-06 via API): shopifyPaymentsAccount = null — no active Shopify Payments account. History (51 orders, $1,697.95, Mar 2024–Jan 2025, ~$33 AOV): 24 PayPal + 19 Shopify Payments + 8 Stripe. The Shopify Payments account went inactive during dormancy; wallets (Shop Pay/Apple/Google Pay) are all off. Fix in Settings → Payments: reactivate Shopify Payments (may need business/bank re-verification), confirm PayPal still connected, enable wallets. Cards likely FAIL at checkout until this is done.
- [ ] [C→G] **LAUNCH = 60-DAY LEARNING PERIOD (Jenna, 2026-09-09 — supersedes/extends the 07-08 curation proposal):** 25–30 designs across 7 test buckets (lucky/ritual · knowledge/confidence · flirty/cheeky · fan behavior/game-day · team/city · simple wearable · conversation starters), heroes per the manifest hero pass (HOT GIRLS KNOW BALL demoted from face-of-brand; MY PARLAY HIT over PARLAY QUEEN). Continuous publishing after launch, every product tagged by bucket/sport/team-city/garment/color/price/creative style/cheekiness (internal Firestore fields — NOT new Shopify tag prefixes). [C] builds the **weekly learning report** (Monday: what got attention · what converted · what created conversation · which category/city/sport/garment/format is winning · make/test/pause/kill list) — sales side automated from Admin API + Firestore joins; traffic/social side needs [G] inputs: GA4 access? Klaviyo API key? Casting/visual world: women of different ages/bodies/styles/fandom types (stat nerd, superstitious one, bettor, tailgater, mom, diehard) — ⚠️ tension with the one-model shoot plan, [G] decision on casting scope. Store state at adoption: 0 active / 32 staged / 0 orders — pre-launch, so this plan IS the launch plan.
- [ ] [C→G] ~~superseded~~ **CURATED LAUNCH proposal (2026-07-08, from outside review — adopted by [C], awaiting [G]):** Drop 1 goes live as ~30 curated designs, **panties + tanks only** (crews held for Drop 1.5 as the premium-anchor expansion), Lucky/ritual as the brand spine (rally cap = his superstition, Rally Panties = hers), Know Ball as the identity tent. Launch nav simplifies to New Drop · The Lucky Collection · Know Ball · Shop All. ⚠️ PANTY GAP: only 1 of 32 staged products is a panty — stage the Lucky intimates line (IT'S NOT LUCK / COMES OFF WHEN WE WIN / RUB FOR LUCK on 8394+8390) before go-live. Creative gates (agency test + 4/5 catalog score) now in manifest; About page rewrite blocked on 2012 origin-story details from founder. Review docs: RALLY_CLAUDE_RESPONSE_TO_REVIEW.md ↔ wife's ChatGPT channel.
- [ ] [G] Publish Drop 1 (trend-shelf items first — they're perishable)

## Phase 6 — Dashboard simplification

- [x] [C] Nav visibility config 2026-07-05: `HIDDEN_NAV_HREFS` in components/Layout.tsx hides Inspirations + LoRA Ops (pages stay URL-routable; one-line revert)
- [ ] [C] Default landing = launch loop; dashboard widgets reordered around it (batches, QA failures, sync status)
- [ ] [C→G] Audit remaining pages after 2 weeks of new-direction use; delete what stayed hidden

## Phase 7 — Marketing engine

- [x] [C] Brand voice guide — `RALLY_MARKETING_LAUNCH_PACK.md` §1 (2026-07-05)
- [x] [C] 30-day content calendar — pack §2 (Day 1 = drop live; weekly arcs: launch / betting / she-talks-to-him / after-dark)
- [x] [C] Launch email + 3-part welcome flow + post-purchase email — pack §3
- [x] [C] Post-purchase survey — pack §4 (3 questions; KPI: % female self-purchase = the acquisition-story number, baselined from day 1)
- [x] [C] UGC engine — ASK ME ABOUT MY RALLY PANTIES recurring series + weekly screenshot contest (pack §2 D2/D29, §3 post-purchase)
- [ ] [C→G] Seeding list criteria: women's-sports podcasts/creators (The GIST/Togethxr audience adjacents), tailgate creators, sports-betting women creators
- [ ] [G] Social handles + posting cadence commitment

## Phase 8 — Ops & legal

- [x] [C] UpPromote removal 2026-07-06 ([G] decision): storefront scrubbed — footer "Brand Ambassadors" link removed, ambassador footer block deleted, Collabs page (page.collabs template = UpPromote embed) unpublished. [G] REMAINING: export affiliate roster from UpPromote dashboard if worth keeping, then uninstall the app in Settings → Apps (uninstall stops billing + auto-removes its script tags). Klaviyo KEPT (launch email engine); Instafeed = cut candidate if on a paid plan.
- [x] [C] Klaviyo Reviews removal 2026-07-06 ([G] decision): theme scrubbed — homepage carousel apps-section deleted (index.json), 4 PDP widgets removed from product.json main section (average-rating, reviews-summary, reviews, reviews-list). Backups: scratchpad theme_backup/*.pre-kr-removal. [G] REMAINING: cancel the Reviews plan in Klaviyo (Account → Billing) and/or uninstall the "Klaviyo Reviews" app in Settings → Apps. Re-add PDP widgets post-launch when reviews exist.

- [x] [G] **Fulfillment: RESOLVED 2026-07-06** — existing arrangement with a fulfillment company OUTSIDE Shopify (no printer selection needed; printer requirements sheet becomes a QC checklist for that partner). OPEN [G→C]: (1) how orders reach the partner (manual/email/CSV/API?) — determines whether we build order-forwarding automation; (2) ~~partner SLAs vs S&R page~~ — [G] confirmed 2026-07-06 the page numbers are reasonable; (3) per-unit print costs → margin sheet
- [ ] [G] Test prints: 1 per blank type incl. 83001 seam test + wash test
- [ ] [G] Trademark filings: RALLY (apparel classes), WOMANSPLAIN (ownable), consult IP attorney with Smack-Apparel exposure summary ([C] drafts the brief)
- [ ] [C] Margin sheet: per-SKU cost stack (blank + print + ship + fees) vs price points

## Phase 9 — PART 2: Amber (virtual model) — revisit → decide → build

Existing infra: `rp_identities` (LoRA + reference-image modes), Flux 2 multi-ref VTON provider, identity routing, reference-image UI (I1–I7 all built, unused).

- [x] [C] Audit complete 2026-07-05. Findings: legacy SYNTHETIC Amber LoRA exists (rp_identities/XRDYafQYgmMmZHbFAabd, trigger rp_amber, 3 artifacts Dec'25–Jan'26, flux-lora, scale 0.65) — predates the Phase I recalibration. The Phase I reference-image infra (Flux 2 multi-ref, A/B harness, references UI, 231 tests) is fully built and 100% unused: no `amber` doc in modern schema, 0 reference images, 0 of 156 teams wired to any identity. The handbook's step 1 (hire real model, 4-hr shoot, $400-800) never happened — that's the true blocker and it's a [G]-world action. 10 persona briefs exist in /identities/ (Amber + 9 more Rally Girls — over-scoped; one face is right per handbook).
- [x] [C] Benchmark complete 2026-07-05 — $0 spent (evaluated the existing Phase B A/B renders: flux_fill vs kolors_vto on TR3008 Black + Athletic Blue, City 69 design). Findings: (1) realism is production-viable TODAY on real model photos — flux_fill keeps truer screen-print ink + garment fidelity; kolors_vto is crisper but regenerates the garment and CLIPPED the text ("AN FRANCISCO") on the side-angle pose; (2) identity consistency is a NON-ISSUE on this path — it edits a real photograph, the face is real and free; (3) both failure modes seen (text clipping at torso edge, low-contrast tone picks) are exactly what the Phase 4 render-QA vision gate catches. ALSO: the legacy LoRA artifacts are MOCKS (weightsUrl → example.com) — no trained Amber ever existed; nothing lost.
- [x] [C] Economics reframe: Amber's actual value = RIGHTS-CLEAN model imagery in poses/scenes we don't have photos for. The current renders paint designs onto LA APPAREL's photography — so the Phase 2 LAA-photo-licensing check gates this whole track. If LAA photos are usable → Amber is post-launch marketing nice-to-have. If NOT → one hired-model shoot solves BOTH problems at once (product photography rights + Amber reference set) for the same $400-800.
- [x] [G] **DECIDED 2026-07-05:** live shoot with one model in a few weeks; Amber (+ possibly additional virtual models) built out by Claude AFTER the initial drop. The shoot is the triple-duty asset source: (1) blank model photos for the render pipeline (1822GD/83001 gap), (2) Amber reference set (IF the model signs AI-training rights), (3) launch marketing content. Shoot brief: `RALLY_MODEL_SHOOT_BRIEF.md`.
- [ ] [G] PRE-SHOOT (time-critical): order LAA samples NOW so blanks arrive before the shoot; get the release contract with explicit AI-training/derivative/perpetual clauses (language in the shoot brief)
- [ ] [C] Post-drop: additional virtual models — squad of 2-3 MAX, each anchored to a real person with a release (the 9 other persona briefs in /identities/ become casting briefs, NOT generation prompts — pure-synthetic faces carry right-of-publicity risk)
- [ ] If GO: [C] complete Amber autonomously —
  - [ ] Reference set completion (poses per blank type: front/back, flat + lifestyle)
  - [ ] Per-blank pose library wired to render pipeline (modelPrintQuad per pose)
  - [ ] Virtual photoshoot pipeline: scene templates × Amber × hero products
  - [ ] Brand consistency guide (Amber's look locked: face, build, styling rules)
  - [ ] Rollout: hero products first, QA gate applies, then fleet-wide
  - [ ] Amber as marketing asset: social content presence decision → [G]

---

## Sequencing (critical path)

```
Phase 1 (files) ──→ Phase 3 (launch) ──→ Phase 5 (Shopify live) ──→ Phase 7 (marketing)
Phase 2 (blanks) ──↗                      Phase 4 (Claude QA) ──↗
Phase 6 (dashboard) — anytime            Phase 8 ops — parallel, printer BEFORE publish
Phase 9 (Amber) — after Drop 1 is live
```

Trend-shelf designs (pointing meme, World Cup) are perishable — they jump the queue at every phase.
