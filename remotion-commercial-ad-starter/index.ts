/**
 * Remotion + GenMagic Commercial Ad Variant Starter
 *
 * Run a live $0 quote first:
 *   npm run quote
 *
 * Generate cached B-roll, packshot, voiceover & music into public/genmagic/:
 *   export GENMAGIC_API_KEY="gm_..."  # Free $0.50 starter credit: https://genmagic.co/get-api-key
 *   npm run generate
 */

interface ModelEntry {
  id: string;
  name: string;
  pricing?: {
    usd_per_unit?: number;
    est_per_generation_usd?: number;
  };
}

async function quoteCommercialAd() {
  const res = await fetch("https://genmagic.co/api/v1/models?category=video");
  if (!res.ok) throw new Error(`Catalog HTTP ${res.status}`);
  const body = (await res.json()) as { data?: ModelEntry[]; models?: ModelEntry[] };
  const models = body.data ?? body.models ?? [];
  const featured = [
    "meta/muse-video-2",
    "bytedance/seedance-2.6-flash",
    "bytedance/seedance-2.6-flash-edit",
    "google/veo-3.1-lite",
    "kwaivgi/kling-v4.5-preview",
    "alibaba/wan-3.0",
  ];

  console.log("\n=== Live Commercial Ad Variant Rates (GenMagic) ===");
  for (const id of featured) {
    const m = models.find((x) => x.id === id);
    if (!m) continue;
    const rate = m.pricing?.usd_per_unit ?? 0;
    const est = m.pricing?.est_per_generation_usd ?? 0;
    console.log(`${m.id.padEnd(36)} | $${rate.toFixed(4)}/sec | est clip $${est.toFixed(3)} | 10 variants ~$${(est * 10).toFixed(2)}`);
  }
  console.log("\nPay-per-result packs from $5 (12-month validity) & Studio ($49/mo) / Agency ($149/mo) plans:");
  console.log("https://genmagic.co/pricing?utm_source=stackblitz&utm_medium=starter&utm_campaign=agency-kit-dec30\n");
}

async function main() {
  if (process.argv.includes("--quote") || !process.env.GENMAGIC_API_KEY) {
    await quoteCommercialAd();
    if (!process.env.GENMAGIC_API_KEY) {
      console.log("Set GENMAGIC_API_KEY to render cached Remotion assets via remotion-genmagic.");
    }
    return;
  }

  const { generateVideoAsset, generateVoiceoverAsset } = await import("remotion-genmagic");
  const clip = await generateVideoAsset({
    model: "meta/muse-video-2",
    prompt: "Overhead slow-motion commercial product shot of ceramic espresso cup steaming on warm stone, crisp studio light",
    duration: 5,
    resolution: "720p",
  });
  const vo = await generateVoiceoverAsset({
    model: "openai/gpt-audio-mini",
    voice: "alloy",
    text: "Crafted for slow mornings. Roasted in small batches and shipped the same day.",
  });
  console.log("Cached assets ready for Remotion staticFile():", { clip, vo });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
