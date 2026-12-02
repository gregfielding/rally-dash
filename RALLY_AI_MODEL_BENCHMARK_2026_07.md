# Rally — AI Model Landscape Refresh (July 2026)

**Purpose:** re-benchmark image-editing / try-on / segmentation / photo-multiplication models before committing the post-launch build order (auto-quad calibration → displacement-map engine → kinetic type).
**Kill criterion (unchanged):** the model must preserve our exact supplied design pixels — never redraw type. Kolors VTO was rejected in the January-era pass for clipping text; that bar stands.
**Method:** web landscape pass 2026-07-08 (fal.ai roundups + vendor/docs + papers). Hands-on A/B still required before any adoption — our Phase B A/B harness can run these directly.

---

## 1. What's actually new since our last pass

### Editing / realism-pass candidates (all fal.ai endpoints)

| Model | Price | Why it matters to us | Text-fidelity risk |
|---|---|---|---|
| **GPT Image 1.5 Edit** | $0.009–0.133/img | The only newcomer with **mask-based inpainting** — the exact shape of our Flux Fill workflow. Direct drop-in A/B. | Medium — inpainting around our pixels is the safe mode; full-region edit is not |
| **FLUX.2 [pro] Edit** | $0.03/MP | Production compositing with **JSON structured prompts + HEX color control** — our 12 colorways have exact hexes; scriptable color-accurate scene work | Medium |
| **Nano Banana Pro Edit** | $0.15/img | Claimed **best-in-class text rendering/typography** — hero-shot tier only at that price | Low (claimed) — verify |
| **Nano Banana 2 Edit** | $0.06–0.16/img | 14 reference images; semantic editing | Medium |
| **Seedream 5.0 Lite Edit** | $0.035/img | Cheap multi-reference product composites (10 refs) | Unknown |

### Virtual try-on (all fal.ai endpoints)

| Model | License | Price | Print-fidelity evidence |
|---|---|---|---|
| **FASHN v1.6** | Commercial | $0.075/gen | Strongest documented print preservation of any VTON we've seen: "print stayed continuous from bodice to hem"; v1.5 noted "text and pattern alignment came through well." **First VTON that might pass our kill criterion.** |
| **FLUX Virtual Try-On Pro** | Commercial | $0.0375+/MP | "Transferred faithfully" claims; BFL family (same lineage as our Flux Fill) |
| **Kling Kolors v1.5** | Commercial | $0.07/gen | Updated since our rejection; re-test is cheap but low priority behind FASHN |
| **Leffa** | Commercial (Meta) | $0.10/gen | Print accuracy undocumented |
| **CatVTON** | ⚠️ research-only | — | Good print retention reported but **no commercial clearance — hard skip** |

### Segmentation

- **SAM 3 (Meta)** — concept-prompted segmentation: "segment the tank top" as a *text prompt*, plus exemplar images. Hosted APIs + open source. Directly upgrades our mask generation (today's SAM prompting is the fragile part — the mean-guard bug class) **and** feeds auto-quad calibration (concept masks give garment bounds for free). Fashion-tech apps are already shipping on it for exactly this.

### Photo multiplication (post-shoot stack)

- **IC-Light V2** — Flux-based relighting + background replacement, $0.10/MP, commercial license via fal. The "shoot once, relight into any scene" workhorse; preserves subject detail by design.
- **Pose-transfer / AI fashion model tooling** has crossed into production-grade (enterprise apparel brands now run full catalog workflows on it). Validates the plan of multiplying our one real shoot — with the standing brand constraint: we re-pose/relight **our real, released model**; we never synthesize fake women.

---

## 2. Hands-on benchmark plan (~$20, one afternoon, existing A/B harness)

Run with real Drop 1 designs (a stacked multi-line + a wide single-line + the (RUB FOR LUCK) small-print case) on TR3008 + 1822GD + 8394:

1. **FASHN v1.6** — the kill-criterion test: does our type survive VTON? (If yes, this changes what's possible for on-body variety pre-shoot.)
2. **GPT Image 1.5 Edit (mask-based)** vs **current Flux Fill** — realism A/B on the same masked regions; judge fabric-follow + zero-text-damage + cost.
3. **FLUX.2 [pro] Edit** — one scene-compose test + one HEX-driven colorway shot.
4. **SAM 3** vs current SAM masks on our 5 known-hard cases (curved garment edges, dark-on-dark).
5. **IC-Light V2** — one LAA photo → 3 relit scenes; check print/garment integrity.
6. *(stretch)* **Nano Banana Pro** — single hero-shot test of the typography claim.

**Skip list:** CatVTON (license), Lucy 2.1 realtime (wrong use case), Grok Imagine (budget generic edits), OmniGen V2 (undocumented print behavior at premium price), end-to-end AI fashion-model generators (authenticity thesis).

---

## 2b. HANDS-ON RESULTS (run 2026-07-08, ~$0.60 total, real assets: Fluent Basketball black TR3008)

Test rig: model photo (TR3008 Black), our flat designed render as garment input, our finished on-model render + SAM mask as edit inputs. Kill criterion: "FLUENT IN BASKETBALL." must survive verbatim. Outputs + reference inputs saved in session scratchpad `benchmark/`.

| Model | Result | What happened |
|---|---|---|
| **FASHN v1.6** (`fal-ai/fashn/tryon/v1.6`) | ❌ **FAIL** | Redrew the type ("FLUEN1T IN" — inserted a character, eroded letterforms, dropped the period, re-centered the left-justified layout) AND invented a different garment (scoop-neck racerback → high-neck cutout tank). Same failure class as Kolors. Marketing claims about text fidelity did not survive contact with our test. |
| **GPT Image 1.5 Edit** (`fal-ai/gpt-image-1.5/edit`) | ❌ **FAIL (hard)** | Replaced the entire design with the word "RETROGRADE" in a different font — despite the mask and explicit preserve instructions. Its "mask-based inpainting" regenerates the region from prompt semantics; it does not preserve underlying pixels. Not a Flux Fill substitute. Fabric realism was excellent, which makes the failure more dangerous, not less. |
| **FLUX.2 [pro] Edit** (`fal-ai/flux-2-pro/edit`) | ✅ **PASS** | Scene composition winner. Golden-hour tailgate scene is genuinely photoreal (vehicles, canopy, people, bokeh); pose identical; garment silhouette preserved; **type survived verbatim** — two lines, left-justified, period intact, correct letterforms. This upgrades/replaces the Kontext scene pipeline for lifestyle imagery from finished renders. ~$0.03/MP. |
| **IC-Light V2** (`fal-ai/iclight-v2`) | ✅ **PASS (marketing tier)** | Dramatic golden-hour relight; garment, pose, and type all preserved. Caveat: white ink renders warm/cream under the new lighting — beautiful for lifestyle/social, NOT for PDP color truth. Post-shoot photo-multiplication capability confirmed with evidence, not vendor claims. |

**Pattern in one line: everything that *regenerates* the garment failed; everything that *edits light/context around* our pixels passed.** Our architecture principle (edit real photos, never regenerate the product) is re-confirmed by the newest generation of models.

## 3. Verdict on the build order

**DECIDED (contingency resolved by hands-on results 2026-07-08):**

1. **Auto-quad calibration — #1, unchanged.** Nothing external replaces it. SAM 3 folds into this workstream when it lands on fal (not hosted there yet — monitor; Meta hosted APIs exist in the meantime).
2. **Displacement-map engine — #2, CONFIRMED.** Both newcomer candidates for the realism pass (FASHN v1.6, GPT Image 1.5 Edit) failed the kill criterion outright. Flux Fill remains the only acceptable AI realism pass, and displacement remains the path to free deterministic realism at scale. The contingency is closed.
3. **Kinetic type — #3, unchanged** (pure code, zero AI dependence, feeds the content calendar from day one).
4. **NEW ADOPTION — FLUX.2 [pro] Edit as the scene/lifestyle image engine** (drop-in endpoint swap in the existing Kontext scene pipeline): finished render → photoreal lifestyle scene with type intact, ~$0.03/MP. Immediate marketing use: every staged product can have tailgate/stadium/bar lifestyle shots before the model shoot even happens.
5. **NEW ADOPTION — IC-Light V2 for marketing-tier relights** (never PDP/catalog: ink color shifts under relight). Post-shoot multiplication stack is confirmed with evidence.

**Standing conclusion, now twice-proven:** models that regenerate the product fail; models that edit light/context around the product pass. The deterministic core stays the moat; AI stays the garnish.

**Strategic note:** prices across the board are single-digit cents and falling; every candidate is behind our existing provider abstraction. The moat conclusion from the response doc stands — deterministic core + calibration data + gates, with swappable AI garnish.
