/**
 * Drop 1 wave 2 — Jenna's launch heroes that were never uploaded (2026-09-11).
 * Atomic create per design (PNGs attached + designFamily=token in ONE write) so
 * onDesignCreated launches exactly once with the correct SKU family. The stock
 * commit path derives designFamily from themeCode ("lucky"), which collides the
 * 8-char SKU segment across LUCKY designs — the July starvation bug.
 * No Shopify: the trigger hardcodes autoSyncShopify=false.
 * Idempotent: skips any family that already has a design doc.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const admin = require("firebase-admin");
admin.initializeApp({ projectId: "rally-dash", storageBucket: "rally-dash.firebasestorage.app" });
const db = admin.firestore();
const bucket = admin.storage().bucket();
const { mergeDesignFiles, buildAssetsFromFiles, computeDesignPngFlags, computeDesignIsComplete } = require("../lib/designFileMergeCore");
const { normalizeColorsForFirestore } = require("../lib/standardPrintInks");
const { DESIGNS } = require("./drop1Manifest");

const DRY = process.argv.includes("--dry-run");
const UID = "ObfUh95u6FYSA0ySksql4AL0L1l2";
const UPLOAD_DIR = path.join(__dirname, "..", "..", "design_exports", "drop1", "upload");
const BATCH = "script_drop1_wave2_heroes";

const B = {
  TR3008: "DMn0kDelrXsoh0ezJ6At",
  CROP: "jeilJdLgGUzdkamNoamD",
  PANTY: "fAHbUEeLBWiou0qS9RAW",
  THONG: "HBRYSa8JzVyNGonZ6mvT",
};
const TANKS = [B.TR3008, B.CROP];
/** Crews held at launch (curated plan) — HF07 deliberately absent. */
const WAVE = {
  notluck: [B.PANTY, ...TANKS],
  rubforlu: [B.PANTY, B.THONG],
  comesoff: [B.PANTY, B.THONG, ...TANKS],
  askme: TANKS,
  womsplbb: TANKS,
  womsplfb: TANKS,
  mansplain: TANKS,
  parlayhi: TANKS,
  drinkson: TANKS,
};

const DESIGN_PLACEMENTS = [
  { placementId: "front_center", x: 0.5, y: 0.5, scale: 0.6, safeArea: { padX: 0.2, padY: 0.2 }, rotationDeg: 0 },
  { placementId: "back_center", x: 0.5, y: 0.5, scale: 0.6, safeArea: { padX: 0.2, padY: 0.2 }, rotationDeg: 0 },
];
const COLORS = [
  { hex: "#111111", name: "Off Black", role: "standard_off_black" },
  { hex: "#FFFFFF", name: "White", role: "standard_white" },
];

async function uploadTone(designId, token, tone) {
  const fileName = `rally_${token}_rally_${tone}.png`;
  const local = path.join(UPLOAD_DIR, fileName);
  if (!fs.existsSync(local)) throw new Error(`missing file ${fileName}`);
  const storagePath = `designs/${designId}/png/${tone}/${fileName}`;
  const dl = crypto.randomUUID();
  const size = fs.statSync(local).size;
  if (!DRY) {
    await bucket.upload(local, {
      destination: storagePath,
      metadata: { contentType: "image/png", metadata: { firebaseStorageDownloadTokens: dl } },
    });
  }
  const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(storagePath)}?alt=media&token=${dl}`;
  return {
    kind: "png", storagePath, downloadUrl, fileName, contentType: "image/png",
    sizeBytes: size, widthPx: 0, heightPx: 0, sha256: null, uploadedByUid: UID,
  };
}

(async () => {
  const existing = await db.collection("designs").where("teamId", "==", "rally_brand").get();
  const haveFamilies = new Set(existing.docs.map((d) => d.data().designFamily));

  for (const [token, targetBlankIds] of Object.entries(WAVE)) {
    const m = DESIGNS.find((d) => d.token === token);
    if (!m) { console.log(`✗ ${token}: not in manifest`); continue; }
    if (haveFamilies.has(token)) { console.log(`= ${token}: design exists, skipping`); continue; }

    const ref = db.collection("designs").doc();
    let files = { lightPng: null, darkPng: null, png: null, lightSvg: null, darkSvg: null, svg: null, lightPdf: null, darkPdf: null, pdf: null };
    for (const tone of ["light", "dark"]) {
      const entry = await uploadTone(ref.id, token, tone);
      files = mergeDesignFiles(files, `${tone}Png`, entry);
    }
    const assets = buildAssetsFromFiles(files);
    const flags = computeDesignPngFlags(files, assets);
    const colors = normalizeColorsForFirestore(COLORS);
    const now = admin.firestore.FieldValue.serverTimestamp();
    const name = `Rally ${m.label}`;

    const doc = {
      id: ref.id,
      name,
      slug: `rally-${token}-rally`,
      teamId: "rally_brand",
      teamNameCache: "Rally",
      teamCode: "RALLY",
      leagueId: null,
      teamCityCache: null,
      teamStateCache: null,
      teamNicknameCache: "Rally",
      designType: "custom_one_off",
      designSeries: null,
      status: "draft",
      tags: [],
      description: null,
      internalNotes: `Drop 1 wave 2 (Jenna launch hero pass 2026-09-09): ${m.lines.join(" ")}`,
      files,
      assets,
      colors,
      colorCount: colors.length,
      placementDefaults: DESIGN_PLACEMENTS,
      linkedBlankVariantCount: 0,
      linkedProductCount: 0,
      hasSvg: false,
      hasPdf: false,
      ...flags,
      searchKeywords: [name.toLowerCase(), "rally", "rally_brand", "custom_one_off", token, m.theme.toLowerCase().replace(/_/g, " ")],
      importKey: `rally_${token}_rally`,
      leagueCode: "RALLY",
      themeCode: m.theme,
      designFamily: token,
      importSource: "bulk_upload",
      importBatchId: BATCH,
      importVersion: "1",
      productLabel: m.label,
      targetBlankIds,
      createdAt: now,
      updatedAt: now,
      createdByUid: UID,
      updatedByUid: UID,
    };
    doc.isComplete = computeDesignIsComplete(doc);

    if (DRY) {
      console.log(`[dry] ${token} → ${name} | theme=${m.theme} | blanks=${targetBlankIds.length} | hasPng=${flags.hasPng} light=${flags.hasLightPng} dark=${flags.hasDarkPng}`);
      continue;
    }
    await ref.set(doc);
    console.log(`+ ${token} → designs/${ref.id} (${name}, ${targetBlankIds.length} blanks)`);
  }
  process.exit(0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
