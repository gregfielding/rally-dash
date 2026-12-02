# Rally Panties — Complete Project Briefing

**Prepared:** July 8, 2026 · **For:** an outside AI assistant (and the human it works with) reviewing this project fresh
**Prepared by:** Claude (the AI engineer/operator working inside the project), at Greg's request

---

## 0. Why you're reading this

You're being briefed on **Rally Panties** — a women's sports-fan apparel brand in the middle of a deliberate reinvention — so you can understand the full scope of the project, ask sharp follow-up questions, and bring a genuinely different perspective.

A few things worth knowing about your role here:

- The person you're talking with sees this project from a different vantage point than the people building it day-to-day. That perspective is **wanted**, not tolerated. The brand's entire thesis is a woman's voice done right — so reactions like "I would never wear that," "that line rings false," or "that's actually funny" are among the most valuable input the project can get.
- Useful context you surface in your conversations may flow back to the build team. Treat this as a two-way channel, not a one-time read.
- Nothing here is confidential in a legal sense, but it's a private business document. Revenue numbers, strategy, and legal reasoning are shared so you can be genuinely useful, not for redistribution.
- A glossary is at the bottom (§12) if terms like "blank," "SKU," or "inpainting" need grounding.

The single most important thing to understand: **this is a story about a brand choosing to stop borrowing other people's intellectual property and start building its own** — and building a software pipeline that makes original merchandise nearly free to produce at scale.

---

## 1. Executive summary

**Rally Panties** (rallypanties.com, Shopify store) sells apparel and intimates for female sports fans. Version 1 of the brand (2024–early 2025) sold team-themed panties using real team names — it made about $1,700 across 51 orders and went dormant. Version 2 — being built right now, mostly during June–July 2026 — is a full reinvention:

- **New creative direction:** bold typographic apparel in a deadpan female voice ("HOT GIRLS KNOW BALL." · "IT'S NOT LUCK. IT'S MY PANTIES.") with **zero team names, zero logos, zero licensed anything**. The customer is a woman who actually watches the games — not "the fan's girlfriend."
- **New product mix:** tank-and-crewneck-forward with intimates as the signature accent, all printed on premium made-in-USA Los Angeles Apparel garments, printed to order (no inventory).
- **A custom-built software pipeline** (the "Rally Dashboard") that goes from a design file to a fully rendered, photographed-looking, priced, tagged Shopify product in minutes, with almost no human labor per product. This is the moat.
- **AI used surgically**: not to generate the designs (those are typographic and code-generated), but to make flat garment photos look photoreal, to place designs on model photos convincingly, to automate quality control, and — as the largest single accelerant — an AI engineer (Claude) building and operating the entire system alongside one human founder.
- **Current status:** storefront rebuilt and live-but-empty, 32 products staged as drafts with approved pricing, payments need reactivation (discovered via audit), fulfillment arranged through an external partner, launch imminent.
- **Long-term thesis:** original IP + a real female audience + a scalable product engine = a brand a larger company would want to buy someday. None of those three things were true of version 1.

---

## 2. The story: from "would get sued" to "worth acquiring"

This section is the heart of the brief. The user asked that it be told honestly.

### 2.1 Version 1 and its problem

The original Rally Panties catalog (roughly March 2024 – January 2025) was fun and got real orders — 51 of them, $1,697.95 total, ~$33 average order — but it was built on borrowed equity. Products and collections used real team names: actual MLB, NFL, and college team identities. There were ~35 team-named collections and over 100 team-named products.

Here's the legal reality that motivated the pivot:

- **Team names and logos are trademarks** owned by teams and leagues, enforced aggressively by their licensing arms. Selling "team name + merch" without a license is straightforward infringement — the kind that gets cease-and-desist letters and worse, especially the moment a brand becomes visible enough to matter. Growth and legal risk scaled together: the better it worked, the faster it would end.
- Even indirect references carry risk: **event phrases** (the famous ones associated with championship events and tournament seasons) are themselves registered trademarks. **Athlete names and likenesses** implicate the right of publicity. **Team color pairings + team fonts** can constitute trade dress infringement even with no name printed.
- There is a well-known line of cases (the Smack Apparel litigation) where courts sided with universities against an apparel maker using school colors and indirect references. The lesson the project internalized: cleverness is not a defense; the safe ground is **generic language, original phrases, and geography**.

So version 1 had a ceiling built into its foundation: it could never be big, because being big was the trigger for being sued. It also had no defensible assets — anyone could print the same team names (illegally) tomorrow.

### 2.2 The pivot: own the IP, own the voice

The reinvention flips every one of those weaknesses:

1. **Original copy is the product.** Every design is an original line written in-house, in a distinct voice (see §3). Original phrases are ownable — trademark filings are planned for the RALLY brand (apparel classes) and standout coinages like WOMANSPLAIN. Instead of infringing IP, the catalog *generates* IP.
2. **Geography instead of teams.** A "City line" (CHICAGO. / SAN FRANCISCO. / city initials on intimates) captures fan identity without touching a single trademark — city names are generic geography. Guardrails are strict and documented: no team fonts, colored ink only on neutral garments (never recreating a team's color pairing), no sport context on the same garment, no mascots or nicknames.
3. **The customer is repositioned.** Version 1 sold novelty panties, implicitly gift-shaped ("fun and flirty underwear," said the old site). Version 2 sells identity to the woman herself: *she* knows ball, *she* bets the parlay, *she* talks back. Tagline-level line: **"Made for the fan, not the fan's girlfriend."** That's an empowerment story with an actual audience behind it — women's sports fandom and female sports-betting participation are both growing fast — and it makes the brand's most viral product feature (women get *asked* about it) into a marketing engine.
4. **Legacy catalog handled.** All 100+ team-named products were moved to draft status (invisible, unsellable) in one pass. The store relaunches clean.

### 2.3 Why this makes the company acquirable

The stated ambition is to build something a larger company (an apparel group, a sports-media company, a marketplace) would want to buy. Post-pivot, the asset list looks like:

- **Owned brand + owned catalog IP** — hundreds of original lines, trademark filings in progress, zero licensing landmines in due diligence.
- **An audience/community** — if the marketing engine works (§7), the brand accumulates followers, UGC, and an email list of a specific, hard-to-reach, high-growth demographic: women who are actually sports fans and buy for themselves. Brands get acquired for their audiences as much as their products.
- **The technology** — a proprietary design-to-storefront pipeline (§4–5) that produces photoreal product imagery and full Shopify listings at near-zero marginal cost. For an acquirer, that's not one brand; it's a machine that can launch *any* typographic apparel brand.
- **Clean, no-inventory economics** — print-on-demand through a fulfillment partner, premium blanks, healthy margins (pricing set at $28–$69 per piece against blank + print costs), no warehouse.

None of that existed in version 1. That's the arc: from a hobby with a lawsuit ceiling to a defensible asset with three independent stores of value.

---

## 3. The brand, in detail

### 3.1 Voice

One page governs all copy, and it's worth internalizing because it's the thing your human collaborator can evaluate better than anyone:

- **Who's talking:** a female fan who is *actually* a fan — not there with her partner, not asking permission, funnier than you.
- **Register:** deadpan verdicts. Short declaratives. One period per sentence — the period is the punchline landing. She never explains the joke. No exclamation points ("excitement is for amateurs; she's been right before").
- **Every line must pass 3 of 4:** screenshot-able with zero context · has a second layer fans get · sounds like actual speech · contains a detail only someone who watches would include.
- **Never:** wine-mom energy, "sorry not sorry," team names/logos, athlete names, event-phrase trademarks, sportsbook brand names.

### 3.2 The look

- **Type system:** Helvetica Neue Bold, ALL CAPS, stacked lines left-justified ragged-right. Plain bold type on quality garments — deliberately "anti-Etsy" (no scripts, no glitter, no live-laugh-love energy).
- **The wordmark:** "Rally" in Genty (a fat bubbly display font) — printed on garments in 12 accent colorways. The storefront logo is the original pink bubble-script "Rally Panties" — deliberately kept as the *single* feminine pop against an otherwise black-Helvetica store. (This was debated and decided: with everything else stripped back, the pink logo reads as intentional rather than cute.)
- **Brand name stays "Rally Panties"** even as the catalog goes tank-heavy — the name carries the feminine energy and the founding story.

### 3.3 The shelves (product themes)

Drop 1 is organized into themed "shelves," each of which is a Shopify collection and a nav item:

| Shelf | Energy | Example lines |
|---|---|---|
| **Know Ball** (main line) | swagger, competence | HOT GIRLS KNOW BALL. · FLUENT IN BASEBALL. · JUST A GIRL WHO KNOWS MORE ABOUT FOOTBALL THAN YOU. |
| **Say It To His Face** (talk line) | she addresses him directly | I DON'T NEED YOU TO MANSPLAIN. I NEED YOU TO GET ME ANOTHER BEER. · DON'T MAKE ME WOMANSPLAIN BASEBALL TO YOU. |
| **Gameday** | tailgate chaos | the TAILGATING, SHOTGUNNING… résumé tee · DRINKS ON YOU AFTER THE GAME. |
| **The Lucky Collection** | superstition franchise | IT'S NOT LUCK. IT'S MY PANTIES. · RUB FOR LUCK. · COMES OFF WHEN WE WIN. |
| **After Dark** | cheeky, intimates-first | BASEBALL BADDIE. · FLOWERS ARE FINE. FLOOR SEATS ARE FOREPLAY. · HOT-DOGGED AND HOME-RUNNED. |
| **Pillows** | one-word team-singular puns | PILLOWS. (the word must stand alone — singular-pun discipline keeps it legally clean) |
| **The Rally Line** | the wordmark itself | "Rally" in Genty, every garment, 12 ink colors |
| **City** | geography as identity | CHICAGO. on a crewneck · SF. on a thong |
| **"SEX, DRUGS, AND ___."** (newest, added July 8) | the fill-in-the-blank franchise | SEX, DRUGS, AND COLORADO FOOTBALL. · SEX, DRUGS, AND EXTRA INNINGS. · SEX, DRUGS, AND MY PARLAY. — the third slot is always generic (a sport, a state+sport, a game moment), which keeps the format legally clean. One flagged caveat: paid-ad platforms restrict drug references, so this line likely lives on organic social and the site, not in ad creative. |
| *(Trend shelf)* | perishable, ships fast | meme-cycle lines with no names/likenesses — the print-on-demand speed advantage |

There's also a betting arc across shelves (MY PARLAY HIT, SO THIS SHIRT WAS FREE. · PARLAY QUEEN.) aimed at the fast-growing women's sports-betting audience — always brand-generic, never naming a sportsbook.

### 3.4 The garments and prices (decided July 6)

All blanks are Los Angeles Apparel, made in USA — a deliberate quality + values story ("premium attitude" needs premium fabric to not feel like a joke shop):

| Garment | LAA style | Price |
|---|---|---|
| Tri-blend racerback tank | TR3008 | $28 |
| Garment-dye crop tank | 1822GD | $32 |
| Heavyweight garment-dye crewneck | HF07 | $69 |
| Bikini panty | 8394 | $25 |
| Thong | 8390 | $20 |
| Hot shorts (pending a print test over the center-back seam) | 83001 | TBD |

Note the crew at $69 and panty at $25 were priced *above* the drafted bands — a deliberate premium/cheeky call by the founder. Whether those numbers read as confident or greedy to an actual female shopper is exactly the kind of question worth your collaborator's gut reaction.

---

## 4. The web app: what the Rally Dashboard is and does

This is the internal tool ("Rally Panties DesignOps") that makes the whole model work. It's a custom web application — not off-the-shelf print-on-demand software — built over roughly four months by one founder plus an AI engineer.

**Stack, in one line:** Next.js (React) web app + Firebase (Firestore database, Cloud Functions backend, cloud file storage), image processing with Sharp, AI inference via the fal.ai platform, Shopify Admin API for the store. 

### 4.1 The core object model (plain-language version)

- **Blank** — a garment that can be printed on (e.g., the TR3008 tank). Owns its photos (flat and on-model, per color), print placement geometry, per-color rendering calibration, masks (see below), and which views exist.
- **Design** — a reusable artwork file (e.g., HOT GIRLS KNOW BALL. in black). Files follow a strict naming convention that encodes league/theme/team/tone, so a folder drag-and-drop is self-describing.
- **Product** — a specific design × blank × identity combination ("Hot Girls Know Ball Crop Tank"), with its variants (color × size), rendered imagery, tags, pricing, and Shopify sync state.
- **Team/entity** — the identity a product belongs to. Under the new brand these are mostly *pseudo-teams* — a "rally_brand" entity for the brand lines and a "city_brand" entity for the City line — the same machinery that once handled real teams, repurposed for owned IP.
- **Taxonomy** — a controlled vocabulary (sport / league / theme codes) that drives filtering, related products, and Shopify tags deterministically.

### 4.2 The pipeline, end to end

What happens when designs are added:

1. **Bulk upload.** Drag a folder of design files in. Filenames are parsed and validated (bad names are rejected at the drop); each file becomes a Design record with theme, tone, and targeting metadata. An editable review table lets the founder adjust labels, target blanks, and colors before committing.
2. **Product spawn.** On commit, the system fans out products automatically: for each design, for each approved blank in the assignment matrix, for each approved garment color, a product with a full color × size variant matrix is created. Identity keys prevent duplicates; SKUs are generated deterministically and checked for global uniqueness.
3. **Rendering.** For each product variant, jobs render the design onto garment photos:
   - **Flat renders:** the design is composited onto the flat garment photo with per-color calibrated position/scale/blend so ink looks printed, not pasted.
   - **On-model renders:** the design is warped through a hand-calibrated four-corner "chest quad" (a perspective transform matching the model's pose), clipped to the garment's actual silhouette using an AI-generated mask so nothing spills onto skin or background, and blended for realism. An optional AI inpainting pass (see §5) makes the print bend with the body.
   - A two-layer sizing system separates *photo geometry* (per blank color, calibrated once) from *design-class sizing* (per product, e.g. "this wide wordmark runs 22% larger") so tuning is reusable.
4. **Quality loop.** Renders are reviewed (today: human + AI eyes; planned: an automated AI vision gate that flags cut-off text, wrong ink color, bad placement before anything ships to the store).
5. **Shopify sync.** A background worker pushes each product to Shopify: title, description, images, all variants with SKUs and prices, metafields, and a deterministic tag set. Products land as **drafts** by default — going live is a deliberate flip, not a side effect.
6. **Merchandising automation.** Smart collections (the shelves, color lines, garment types) are created and maintained automatically from tag rules — no manual collection curation.

The founder's stated goal for the system: **"1 design → many products → Shopify with as few clicks as possible."** That is now real: the most recent launch took 32 products from database to fully-imaged, priced Shopify drafts in about an hour, unattended.

### 4.3 Operational features

- Job/batch tracking with progress UI (renders, launches, syncs are all asynchronous jobs with retry and failure surfacing)
- An AI cost meter (every AI inference call is metered against a price table, so the founder can see spend per batch)
- Per-product "retry sync," deep links from batches to created products, pre-commit SKU/cost preview
- Dashboard navigation was simplified for the new direction (legacy/experimental surfaces hidden, launch loop promoted)

### 4.4 Future capabilities (planned, in rough order)

- **AI render QA gate** (vision model checks every render before publish; failures block sync with a reason)
- **AI product-page copy generation** (titles/descriptions/SEO in the house voice, generated from taxonomy + the design's own line, never generic boilerplate)
- **Displacement-map realism engine** — replacing much of the per-image AI inpainting with a one-time physical calibration per garment photo (fabric wrinkle/shading maps), making photoreal renders instant and free at any scale
- **Order forwarding automation** to the fulfillment partner (once their intake format is known)
- **Virtual model program ("Amber")** — see §5.4

---

## 5. Where AI is — and isn't — in this project

This section is deliberately precise, because "AI apparel brand" usually means something different (and worse) than what's happening here.

### 5.1 What is *not* AI

**The designs themselves.** Every line is written by humans; every design file is rendered *programmatically* — SVG typography through an image library with exact fonts, ink colors, and layout rules (originally Illustrator files; now generated by a script that guarantees house style: left-justified stacking, curly apostrophes, correct tone-per-garment ink). This matters for two reasons: the art is consistent and printable at production resolution, and the IP story is clean — these are authored works, not model outputs of ambiguous provenance.

### 5.2 AI in the production pipeline (all via fal.ai, all metered)

| Use | Model class | What it does | Cost |
|---|---|---|---|
| Garment segmentation | SAM (Segment Anything) | Generates the pixel-accurate mask of a garment in a photo, so on-model prints clip exactly at fabric edges | ~$0.005/image |
| On-model realism | Flux Fill (inpainting) | Repaints the design region of a real model photo so the print follows body curvature, wrinkles, and lighting | pennies/image |
| Alternative try-on | Kolors Virtual Try-On | A/B-tested against Flux Fill; crisper but regenerates the garment (rejected as primary for fidelity reasons — it once clipped text) | pennies/image |
| Scene shots | Flux Kontext | Places a rendered product into styled lifestyle scenes (curated prompt templates) | pennies/image |

Two architectural findings from testing worth knowing: (1) editing **real photographs** (inpainting) preserves product truth far better than generating garments from scratch — so the pipeline is anchored to real photography; (2) identity consistency is a non-issue on this path because the face in the photo is a real person's.

### 5.3 AI as the engineer and operator

The largest AI leverage in the project is not in the product images — it's that **Claude (Anthropic's model) functions as the project's engineer, operator, and increasingly its storefront manager**, working in long sessions with the founder. Concretely, in the last month Claude has: designed and generated the full Drop 1 file set (174 files) with visual self-QA; built and tuned the render engine improvements (perspective warp, silhouette clipping, sizing system); run the end-to-end product launches and caught/fixed three pipeline bugs by testing its own output; rebuilt the Shopify storefront (navigation, collections, pages, theme typography) via API; audited and staged the legacy catalog; run the payments audit that found the inactive payment account; and written the marketing pack and the planning docs. The founder directs, decides, and approves; the AI executes and verifies. A planned next step wires Claude into the product itself (the QA gate and copy generation above).

### 5.4 The virtual model program ("Amber") — planned, post-launch

The plan: hire a real model for one photo shoot that does triple duty — (1) product photography for every garment, (2) launch marketing content, and (3) *with an explicitly negotiated AI-training release*, a reference image set for a virtual model. After the drop, "Amber" (the virtual model) can appear in unlimited AI-generated poses/scenes wearing any product — rights-clean because she's anchored to a real, compensated, consenting person. A small squad (2–3 virtual models max) may follow, each anchored to a real person with a release. Pure-synthetic faces were considered and rejected: right-of-publicity risk and no story. This is a marketing capability, not a replacement for the product-truth render pipeline.

---

## 6. Shopify: plan, integration, and current state

### 6.1 Integration architecture

A custom (private) Shopify app — "Rally Panties DesignOps Sync" — connects the pipeline to the store via Shopify's Admin APIs:

- **Product sync worker:** database-triggered jobs push products with full media, variant matrices, metafields, and tags. Draft-by-default; idempotent (safe to re-run).
- **Deterministic tags** drive everything downstream: `theme:` (shelf), `product_type:`, `color:` (ink), `garment:` (fabric colors), city/team/league codes. Tags are generated by shared code, never hand-typed.
- **Smart collections** are created automatically from tag rules — the 8 shelf collections + color lines + garment types maintain themselves as products flow in.
- **Storefront management via API:** the app's permissions were expanded (a supervised OAuth process) to manage navigation menus, pages, and the theme itself — so the storefront rebuild below was executed programmatically, with backups of everything changed.

### 6.2 The storefront rebuild (completed July 6)

- **Navigation:** New Drop · Know Ball · Gameday · After Dark · The Lucky Collection · City · Shop All (replacing the old Baseball/Football/College nav)
- **Pages:** About ("Do you even watch?" founding story), FAQ, Shipping & Returns — written in the brand voice; policy numbers (2–5 day production, 3–7 day US shipping, 30-day apparel returns, intimates final sale) confirmed by the founder
- **Theme:** typography flipped from a flowery serif (Playfair Display) to bold uppercase Helvetica sitewide; hero reads "FOR WOMEN WHO KNOW BALL."; buttons black; stale sections removed; the pink logo deliberately kept (§3.2)
- **Legacy catalog:** 100+ team-named products and their collections drafted/retired

### 6.3 Commercial state (as of July 8, 2026)

- **32 products staged as Shopify drafts**, fully imaged and priced ($28/$32/$69/$25), invisible to shoppers until flipped active
- **Store history:** 51 lifetime orders, $1,697.95, ~$33 AOV (March 2024 – January 2025), paid via PayPal (24), Shopify Payments (19), and Stripe (8)
- **⚠️ One launch blocker found by audit:** the Shopify Payments account went inactive during dormancy (and digital wallets are off) — card checkout would likely fail today. Reactivation in store settings is a founder to-do before going live. PayPal likely still connected (it was the highest-volume provider).
- **Fulfillment:** handled by an external fulfillment company the founder has an arrangement with, outside Shopify. Their order-intake format, exact SLAs, and per-unit costs are the remaining operational unknowns (the site's shipping promises were set conservatively and founder-confirmed).

### 6.4 Launch sequence from here

1. Founder reactivates payments (10-minute admin task)
2. Flip the 32 staged products active; homepage "New Drop" section re-enables; collections populate automatically
3. Upload the rest of Drop 1 in waves (the full set is 69 designs / 174 files, generated and waiting) — trend-shelf items first because they're perishable
4. Marketing engine starts (§7)

---

## 7. Marketing plan (built, not yet running)

A complete launch pack exists: brand voice guide, a 30-day content calendar (daily short-form video with weekly arcs: launch week → the betting arc → "she talks to him" → After Dark), a launch email + 3-part welcome flow + post-purchase email, and a post-purchase survey.

Three mechanics worth understanding:

- **The product is the content engine.** ASK ME ABOUT MY RALLY PANTIES. is a recurring series by design (wear it, count who asks). PILLOWS. is engagement bait by design (say nothing, let comments do the work). Every drop is a content season.
- **The KPI that matters:** **% of purchases that are women buying for themselves** — measured from day one via the post-purchase survey. That number *is* the brand thesis; if it's low, the positioning isn't landing. (Men buying gifts are a real, welcomed segment — but they're the second story, marketed to honestly as "get her the right gift.")
- **Seeding over ads at first:** 10–15 free-product sends to women who post sports takes (not sports thirst-traps), tailgate creators, women's-sports podcast hosts. One line with the package: "You know ball. Wear the proof." Paid ads come later — and note the flagged constraint that the newest theme line ("SEX, DRUGS, AND ___.") probably can't appear in paid creative at all.

---

## 8. The numbers snapshot (honest version)

- Lifetime revenue: **$1,697.95** (51 orders, ~$33 AOV) — all from the old brand; the new brand has sold nothing yet (hasn't launched)
- Catalog staged: 32 products live-ready; 69 designs / 174 production files generated for Drop 1
- Marginal cost per new product: cents (rendering) — the pipeline's whole point
- Fixed costs: Shopify subscription, Firebase (modest), fal.ai usage (metered pennies), LA Apparel blanks + print costs via the fulfillment partner (per-unit costs TBD — the margin sheet is a known open item)
- Pricing margins: not final until the partner's print costs land, but at $28–$69 retail on wholesale-priced blanks, the structure is healthy by design

This is a pre-revenue relaunch with real infrastructure, not a revenue story yet. The bet is that the machine + the voice + the audience compound.

---

## 9. Where a different perspective genuinely helps

These are live questions, not settled ones. Reactions — especially from a woman evaluating the brand as its actual customer — carry more weight than any analysis the build team can do:

1. **Does the voice ring true?** The copy is written *as* a woman's voice. Which lines land, and which read like a man writing what he thinks a funny woman sounds like? (This is the existential quality bar.)
2. **Pricing gut-check:** $69 for the crewneck (premium heavyweight fleece, deliberately cheeky number), $25–28 for tanks and panties. Confident or off-putting? Would *you* pay it?
3. **The After Dark / "SEX, DRUGS, AND ___." boundary:** how far is too far before the empowerment story curdles into the male-gaze story the brand is explicitly leaving behind? Where's the line between "her joke" and "a joke about her"?
4. **What would make you follow the account?** The content calendar assumes certain formats work (try-on hauls, deadpan product videos, "shirts that end arguments"). What's missing? What would you actually send to a group chat?
5. **The gift-buyer tension:** marketing to men buying for her without re-centering the brand on them — is the current line ("get her something she'll actually wear") right?
6. **The name:** "Rally Panties" as a brand name for a catalog that's now mostly tanks and crews — endearing anchor or ceiling? (Current decision: keep it. Push back if that's wrong.)
7. **The model shoot:** one model, one day, triple duty (product photos / marketing / AI reference set with consent). What would you want to see in how the AI-model part is handled to feel good about it?
8. **Anything about the story in §2** that doesn't hold up — the acquisition thesis included.

And one standing request: when your conversations surface a strong reaction or a better idea, send it back. It will be read by the team (human and AI both), taken seriously, and often shipped — the manifest already contains multiple lines and decisions that started as offhand remarks.

---

## 10. Timeline recap

| When | What |
|---|---|
| Mar 2024 – Jan 2025 | Version 1 sells team-named products; 51 orders; goes dormant |
| ~Mar–Jun 2026 | Rally Dashboard built: object model, bulk import, render engine, jobs, Shopify sync, cost metering |
| Jun–Jul 2026 | The pivot: brand voice + capsule written; render engine upgraded (on-model realism, masks, warps); Drop 1 files generated (174); crop tank added; 32 products staged with approved pricing; legacy catalog drafted; storefront rebuilt (nav/pages/theme); collections automated; payments gap found; fulfillment confirmed as arranged; "SEX, DRUGS, AND ___." shelf added |
| Next | Payments reactivation → go live → Drop 1 waves → marketing engine → model shoot → AI QA gate + copy gen → Amber |

---

## 11. One-paragraph version (if someone asks what this is)

Rally Panties is a women's sports-fan apparel brand relaunching around a simple idea: women who actually watch sports deserve merch with a spine — bold type, deadpan jokes in her voice, premium made-in-USA garments, zero borrowed team logos. Behind it is a custom software pipeline, built by one founder working with an AI engineer, that turns a written line into photoreal product listings automatically — which means the brand can ship new ideas at meme speed with no inventory. The old version of this store borrowed team names and could never scale without legal risk; the new version owns everything it prints, aims to build a real community of female fans, and is engineered from day one to be the kind of asset — brand, audience, and machine — that a bigger company eventually wants to buy.

---

## 12. Glossary

- **Blank** — an unprinted garment (the tank/crew/panty before a design goes on)
- **SKU** — the unique code for one sellable variant (style + color + size)
- **AOV** — average order value
- **Drop** — a themed batch release of products (streetwear cadence)
- **Print-on-demand** — items are printed when ordered; no inventory
- **Draft product (Shopify)** — a product that exists in the store's admin but is invisible/unsellable until activated
- **Smart collection** — a Shopify collection that auto-includes products matching tag rules
- **Metafield** — custom structured data attached to a Shopify product
- **Compositing** — layering a design image onto a garment photo programmatically
- **Segmentation / SAM** — AI that outlines exactly which pixels are the garment (a "mask")
- **Inpainting (Flux Fill)** — AI that repaints a selected region of a real photo (here: making a print follow fabric and body)
- **VTON** — "virtual try-on" model class
- **Homography / perspective warp** — the math that maps a flat design onto an angled surface (a model's chest) convincingly
- **LoRA** — a lightweight custom-trained AI model add-on (relevant to the future virtual-model work)
- **Right of publicity** — a person's legal control over commercial use of their name/likeness (why athlete references are banned)
- **Trade dress** — the legal protection of a look (why team color pairings + fonts are avoided even without names)
