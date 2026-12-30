#!/usr/bin/env node
/**
 * Zero-dependency commercial AI video cost estimator & spend-capped Batch runner.
 * Reads live per-second pricing directly from https://genmagic.co/api/v1/models?category=video
 *
 * Usage:
 *   node scripts/agency-batch-runner.mjs --model meta/muse-video-2 --clips 20 --seconds 5 --resolution 720p
 *   GENMAGIC_API_KEY=gm_... node scripts/agency-batch-runner.mjs --estimate-api
 */

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const modelId = getArg("--model", "meta/muse-video-2");
const clips = Math.max(1, Number(getArg("--clips", "12")) || 12);
const seconds = Math.max(3, Number(getArg("--seconds", "5")) || 5);
const resolution = getArg("--resolution", "720p");
const runApiEstimate = args.includes("--estimate-api");

async function main() {
  const res = await fetch("https://genmagic.co/api/v1/models?category=video");
  if (!res.ok) throw new Error(`Failed to fetch live models: HTTP ${res.status}`);
  const data = await res.json();
  const models = data.data || data.models || (Array.isArray(data) ? data : []);
  const model = models.find((m) => m.id === modelId);
  if (!model) {
    console.error(`Model ${modelId} not found. Available sample:`, models.slice(0, 8).map((m) => m.id).join(", "));
    process.exit(1);
  }

  const p = model.pricing || {};
  const rateMap = (p.video && p.video.usd_per_second) || {};
  const rate = Number(rateMap[resolution] ?? p.usd_per_unit ?? 0.075);
  const totalUsd = clips * seconds * rate;
  const maxTotalCents = Math.ceil(totalUsd * 100 * 1.1);

  console.log(`\nLive GenMagic Commercial Campaign Quote`);
  console.log(`---------------------------------------`);
  console.log(`Model:          ${model.name} (${model.id})`);
  console.log(`Workload:       ${clips} clips x ${seconds}s @ ${resolution}`);
  console.log(`Live rate:      $${rate.toFixed(4)} / second`);
  console.log(`Est. spend:     $${totalUsd.toFixed(2)} (failed renders cost $0)`);
  console.log(`Spend cap:      ${maxTotalCents} cents ($${(maxTotalCents / 100).toFixed(2)})`);
  console.log(`Batch tier:     ${clips > 12 ? "Studio ($49/mo) or Team & Agency ($149/mo): unlocks up to 100 items/batch" : "Pay-As-You-Go ($5+ pack, valid 12 months, up to 12 items/batch)"}`);
  console.log(`Checkout:       https://genmagic.co/pricing?utm_source=github-agency-kit&utm_medium=cli&utm_campaign=commercial-dec30\n`);

  if (runApiEstimate) {
    const key = process.env.GENMAGIC_API_KEY;
    if (!key) {
      console.error("Set GENMAGIC_API_KEY to run POST /api/v1/batches dry-run. Free $0.50 key: https://genmagic.co/get-api-key");
      process.exit(1);
    }
    const payload = {
      type: "video",
      model: model.id,
      estimate_only: true,
      max_total_cents: maxTotalCents,
      items: Array.from({ length: Math.min(clips, 3) }, (_, i) => ({
        prompt: `Commercial product showcase clip variant ${i + 1}, studio lighting`,
        duration: seconds,
        resolution,
      })),
    };
    const apiRes = await fetch("https://genmagic.co/api/v1/batches", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    console.log("API dry-run HTTP", apiRes.status, await apiRes.text());
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
