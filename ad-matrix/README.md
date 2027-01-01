# Agency Multi-Variant Ad Matrix CLI (GenMagic Batch API)

Turn a creative brief CSV (hooks x product shots) into a multi-model video ad test matrix across **Meta Muse Video 2**, **Kling 4.5**, **Seedance 2.6 Flash**, and **Sand AI MAGI-2** on one pay-as-you-go GenMagic API key.

- Zero external npm packages (Node 18+ built-in `fetch` only).
- Quotes the entire multi-model matrix for **$0** via `POST https://genmagic.co/api/v1/estimate` before spending a cent (no API key required for `--dry-run`).
- Refuses to launch if the combined matrix exceeds `--max-usd` and passes `max_total_cents` on every `POST /api/v1/batches` call.

## Quick Start

```bash
# 1. Quote 4 hooks x 3 models = 12 ad variants for $0 (no API key needed)
node ad-matrix-batch.mjs \
  --csv sample-ad-matrix.csv \
  --models meta/muse-video-2,kwaivgi/kling-v4.5-preview,bytedance/seedance-2.6-flash \
  --duration 5 --resolution 720p --max-usd 15 --dry-run

# 2. Launch the spend-capped batches with your GenMagic API key
export GENMAGIC_API_KEY=gm_live_...
node ad-matrix-batch.mjs \
  --csv sample-ad-matrix.csv \
  --models meta/muse-video-2,kwaivgi/kling-v4.5-preview \
  --duration 5 --resolution 720p --max-usd 15
```

- Get a pay-as-you-go API key (free test credit included): [genmagic.co/get-api-key](https://genmagic.co/get-api-key?utm_source=agency-ad-matrix&utm_medium=cli&utm_campaign=ai-video-agency-kit)
- Enable capped Auto Top-Up for weekly client ad sprints: [genmagic.co/credits](https://genmagic.co/credits?utm_source=agency-ad-matrix&utm_medium=cli&utm_campaign=ai-video-agency-kit)
