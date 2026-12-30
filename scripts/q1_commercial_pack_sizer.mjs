#!/usr/bin/env node
/**
 * Q1 2027 Commercial AI Video & API Pack Sizer (live GenMagic catalog)
 *
 * Fetches live pay-per-result video model pricing from https://genmagic.co/api/v1/models?category=video,
 * prices any commercial campaign volume (clips x seconds), and recommends the exact GenMagic
 * commercial credit pack ($100, $250, $500, $1,000) or Studio / Team & Agency plan.
 *
 * Usage:
 *   node scripts/q1_commercial_pack_sizer.mjs --clips 250 --seconds 5 --model google/veo-3.1-lite
 *   node scripts/q1_commercial_pack_sizer.mjs --clips 1000 --seconds 6 --model bytedance/seedance-2.6-flash
 */

const args = process.argv.slice(2);
function argVal(flag, fallback) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const clips = Math.max(1, Number(argVal("--clips", "250")) || 250);
const seconds = Math.max(1, Number(argVal("--seconds", "5")) || 5);
const modelQuery = argVal("--model", "google/veo-3.1-lite").toLowerCase();

const COMMERCIAL_PACKS = [
  { usd: 100, bonusPct: 20, label: "$100 Commercial Pack ($120 credit with +20% bonus)" },
  { usd: 250, bonusPct: 20, label: "$250 Studio Pack ($300 credit with +20% bonus)" },
  { usd: 500, bonusPct: 20, label: "$500 Agency Bulk Pack ($600 credit with +20% bonus)" },
  { usd: 1000, bonusPct: 20, label: "$1,000 Studio Bulk Pack ($1,200 credit with +20% bonus)" },
];

const res = await fetch("https://genmagic.co/api/v1/models?category=video");
if (!res.ok) throw new Error(`Catalog fetch failed: HTTP ${res.status}`);
const body = await res.json();
const models = Array.isArray(body) ? body : (body.data || body.models || []);
const model =
  models.find((m) => String(m.id || "").toLowerCase() === modelQuery) ||
  models.find((m) => String(m.id || "").toLowerCase().includes(modelQuery)) ||
  models[0];

if (!model) throw new Error("No video models returned by live catalog.");

const perSecUsd =
  Number(model.pricing?.per_second_usd) ||
  Number(model.price_per_second_usd) ||
  (Number(model.pricing?.per_video_usd) ? Number(model.pricing.per_video_usd) / 5 : 0.045);

const perClipUsd = perSecUsd * seconds;
const totalUsd = perClipUsd * clips;
const recPack =
  COMMERCIAL_PACKS.find((p) => p.usd * (1 + p.bonusPct / 100) >= totalUsd) ||
  COMMERCIAL_PACKS[COMMERCIAL_PACKS.length - 1];

console.log(JSON.stringify({
  catalog_video_models: models.length,
  model: model.id,
  name: model.name || model.id,
  clips,
  seconds,
  estimated_per_clip_usd: Number(perClipUsd.toFixed(4)),
  estimated_campaign_usd: Number(totalUsd.toFixed(2)),
  failed_render_charge_usd: 0,
  credit_validity_months: 12,
  recommended_commercial_pack: recPack,
  direct_checkout_pages: {
    commercial_studio: "https://genmagic.co/commercial-templates?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
    mcp_agents: "https://genmagic.co/mcp?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
    n8n_workflows: "https://genmagic.co/n8n?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
    make_scenarios: "https://genmagic.co/make?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
    zapier_zaps: "https://genmagic.co/zapier?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
    api_docs: "https://genmagic.co/developers?utm_source=github&utm_medium=release&utm_campaign=q1_commercial_packs",
  },
}, null, 2));
