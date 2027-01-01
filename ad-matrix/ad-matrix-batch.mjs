#!/usr/bin/env node
/**
 * GenMagic Multi-Variant Agency Ad Matrix CLI (zero external dependencies, Node 18+).
 *
 * Reads a CSV of campaign hooks/angles and generates a spend-capped multi-model
 * video ad test matrix via POST /api/v1/batches, quoting the exact cost for $0
 * upfront via POST /api/v1/estimate (no API key required for dry-run).
 *
 * Usage:
 *   node ad-matrix-batch.mjs --csv sample-ad-matrix.csv --models meta/muse-video-2,kwaivgi/kling-v4.5-preview --duration 5 --resolution 720p --dry-run
 *   GENMAGIC_API_KEY=gm_live_... node ad-matrix-batch.mjs --csv sample-ad-matrix.csv --models meta/muse-video-2 --max-usd 10
 */

import fs from "node:fs";

const API_BASE = process.env.GENMAGIC_API_BASE || "https://genmagic.co/api/v1";
const CLIENT_HEADER = "agency-ad-matrix-cli/1.0.0";

function parseArgs(argv) {
  const args = {
    csv: "",
    models: ["meta/muse-video-2", "kwaivgi/kling-v4.5-preview"],
    duration: 5,
    resolution: "720p",
    aspectRatio: "9:16",
    maxUsd: 25,
    campaign: "Q1 Agency Ad Matrix",
    style: "Crisp UGC commercial lighting, natural handheld motion, sharp product focus",
    webhook: "",
    dryRun: false,
    join: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const next = () => argv[++i];
    if (k === "--csv") args.csv = next();
    else if (k === "--models") args.models = next().split(",").map((s) => s.trim()).filter(Boolean);
    else if (k === "--duration") args.duration = Number(next());
    else if (k === "--resolution") args.resolution = next();
    else if (k === "--aspect-ratio") args.aspectRatio = next();
    else if (k === "--max-usd") args.maxUsd = Number(next());
    else if (k === "--campaign") args.campaign = next();
    else if (k === "--style") args.style = next();
    else if (k === "--webhook") args.webhook = next();
    else if (k === "--dry-run") args.dryRun = true;
    else if (k === "--join") args.join = true;
  }
  return args;
}

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function loadRows(csvPath) {
  const raw = fs.readFileSync(csvPath, "utf8").trim().split(/\r?\n/).filter(Boolean);
  if (raw.length < 2) throw new Error("CSV needs a header row and at least 1 variant row.");
  const headers = parseCsvLine(raw[0]).map((h) => h.toLowerCase());
  return raw.slice(1).map((line, idx) => {
    const cols = parseCsvLine(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? "";
    });
    return {
      variant: obj.variant_id || `V${idx + 1}`,
      hook: obj.hook || "",
      visual: obj.visual_prompt || obj.prompt || "",
      imageUrl: obj.product_image_url || obj.image_url || "",
      aspectRatio: obj.aspect_ratio || "",
    };
  });
}

async function postJson(path, body, apiKey) {
  const headers = {
    "Content-Type": "application/json",
    "X-GenMagic-Client": CLIENT_HEADER,
  };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || `HTTP ${res.status}`;
    const err = new Error(`${path} failed (${res.status}): ${msg}`);
    err.status = res.status;
    err.payUrl = data?.pay_url || "https://genmagic.co/credits?utm_source=agency-ad-matrix";
    throw err;
  }
  return data;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.csv) {
    console.error("Usage: node ad-matrix-batch.mjs --csv sample-ad-matrix.csv [--models m1,m2] [--dry-run]");
    process.exit(1);
  }
  const rows = loadRows(args.csv);
  const maxCents = Math.round(args.maxUsd * 100);
  console.log(`Loaded ${rows.length} creative hooks x ${args.models.length} model(s) = ${rows.length * args.models.length} total video variants.`);
  console.log(`Spend cap: $${args.maxUsd.toFixed(2)} (${maxCents} cents) | ${args.duration}s @ ${args.resolution}\n`);

  let grandTotalCents = 0;
  const quotes = [];
  for (const model of args.models) {
    const est = await postJson("/estimate", {
      model,
      count: rows.length,
      duration: args.duration,
      resolution: args.resolution,
      generate_audio: true,
    });
    const totalUsd = est.total_usd ?? (est.total_cents != null ? est.total_cents / 100 : 0);
    const totalCents = est.total_cents ?? Math.round(totalUsd * 100);
    const perClipUsd = rows.length ? totalUsd / rows.length : 0;
    grandTotalCents += totalCents;
    quotes.push({ model, totalUsd, totalCents, perClipUsd });
    console.log(`  [Quote $0] ${model}: ${rows.length} x ${args.duration}s ${args.resolution} = $${totalUsd.toFixed(3)} ($${perClipUsd.toFixed(3)}/clip)`);
  }

  console.log(`\nCombined matrix estimate: $${(grandTotalCents / 100).toFixed(3)} (cap: $${args.maxUsd.toFixed(2)}, within_cap=${grandTotalCents <= maxCents})`);
  if (grandTotalCents > maxCents) {
    console.error("Refusing to launch: combined estimate exceeds --max-usd cap.");
    process.exit(2);
  }

  if (args.dryRun) {
    console.log("\nDry-run complete ($0 spent). Remove --dry-run and export GENMAGIC_API_KEY to launch batches.");
    return;
  }

  const apiKey = process.env.GENMAGIC_API_KEY;
  if (!apiKey) {
    console.error("Missing GENMAGIC_API_KEY. Get one at https://genmagic.co/get-api-key?utm_source=agency-ad-matrix");
    process.exit(1);
  }

  let remainingCents = maxCents;
  for (const q of quotes) {
    const batchCap = Math.min(remainingCents, Math.ceil(q.totalCents * 1.1) + 50);
    const items = rows.map((r) => ({
      prompt: [r.hook ? `Hook: ${r.hook}.` : "", r.visual].filter(Boolean).join(" "),
      ...(r.imageUrl ? { image: r.imageUrl } : {}),
      ...(r.aspectRatio ? { aspect_ratio: r.aspectRatio } : {}),
    }));
    const payload = {
      type: "video",
      name: `${args.campaign} - ${q.model}`,
      model: q.model,
      duration: args.duration,
      resolution: args.resolution,
      aspect_ratio: args.aspectRatio,
      style: args.style,
      max_total_cents: batchCap,
      ...(args.webhook ? { webhook_url: args.webhook } : {}),
      items,
    };
    const created = await postJson("/batches", payload, apiKey);
    remainingCents = Math.max(0, remainingCents - q.totalCents);
    console.log(`Launched batch ${created.id} for ${q.model} (${items.length} clips, cap $${(batchCap / 100).toFixed(2)})`);
  }
}

main().catch((err) => {
  console.error(err.message);
  if (err.status === 402 && err.payUrl) {
    console.error(`Top up or enable Auto Top-Up: ${err.payUrl}`);
  }
  process.exit(1);
});
