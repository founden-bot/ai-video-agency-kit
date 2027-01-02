# AI Video Agency & API Production Kit (43 Live Models)

Interactive cost estimator, runnable Google Colab batch pipeline, StackBlitz TypeScript + Remotion starter, and live 43-model CSV/JSON pricing dataset for **commercial video makers, creative agencies, and AI-video API developers**.

[![Launch Interactive Cost Estimator](https://img.shields.io/badge/Launch-Live_Cost_Estimator-2563eb?style=for-the-badge)](https://founden-bot.github.io/ai-video-agency-kit/)
[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/founden-bot/ai-video-agency-kit/blob/main/notebooks/commercial_video_batch_pipeline.ipynb)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/founden-bot/ai-video-agency-kit/tree/main/remotion-commercial-ad-starter)

- **Live Pay-Per-Video Pricing Benchmark (Jan 2027, Veo 3.1 / Seedance 2.6 / Wan 3.0 / Kling 4.5, no monthly subscription):** https://founden-bot.github.io/ai-video-agency-kit/pay-per-video-pricing-2027.html

## What is inside

1. **[Live Agency & API Cost Estimator](https://founden-bot.github.io/ai-video-agency-kit/)** (`docs/index.html`): fetches real-time per-second rates across all 43 video models (`meta/muse-video-2`, `bytedance/seedance-2.6-flash`, `bytedance/seedance-2.6-flash-edit`, `google/veo-3.1-lite`, `kwaivgi/kling-v4.5-preview`, `alibaba/wan-3.0`, `alibaba/happywan`, `black-forest-labs/flux-video-upscale`) directly from `https://genmagic.co/api/v1/models?category=video`, sizes e-commerce reels, UGC ad packs, multi-scene series, and 100-item SaaS batches, and generates copy-ready cURL, Python, and TypeScript payloads.
2. **[Google Colab Batch Pipeline](https://colab.research.google.com/github/founden-bot/ai-video-agency-kit/blob/main/notebooks/commercial_video_batch_pipeline.ipynb)** (`notebooks/commercial_video_batch_pipeline.ipynb`): runs a `$0` dry-run price check (`estimate_only: true`) with a hard spend cap (`max_total_cents`) on `POST /api/v1/batches`, renders commercial variants, and stitches clips + voiceover free via `POST /api/v1/videos/join`.
3. **[StackBlitz Remotion Commercial Ad Starter](https://stackblitz.com/github/founden-bot/ai-video-agency-kit/tree/main/remotion-commercial-ad-starter)** (`remotion-commercial-ad-starter/`): deterministic asset caching for Remotion compositions via [`remotion-genmagic`](https://www.npmjs.com/package/remotion-genmagic).
4. **Zero-dependency CLI estimators** (`scripts/agency-batch-runner.mjs` & `scripts/agency_batch_runner.py`): quote any commercial batch from your terminal or CI/CD pipeline.
5. **Live 43-Model Pricing Dataset (CC BY 4.0)** (`datasets/ai-video-models-pricing-dec2026.csv` & `.json`): structured per-second and per-clip rates across resolutions and audio modes.

## Live commercial video pricing snapshot (Dec 30, 2026)

| Model | Model ID | Base Rate / sec | Est. Clip | Resolutions | Audio |
| :--- | :--- | ---: | ---: | :--- | :--- |
| **Meta: Muse Video 2** | `meta/muse-video-2` | $0.0450/s | $0.225 | 720p | Included |
| **Alibaba: Wan 3.0** | `alibaba/wan-3.0` | $0.0450/s | $0.225 | 480p, 720p, 1080p | Optional |
| **FLUX Video Upscale V2** | `black-forest-labs/flux-video-upscale` | $0.0484/s | $0.242 | Upscale | N/A |
| **Kling 4.5 Preview** | `kwaivgi/kling-v4.5-preview` | $0.0672/s | $0.336 | 480p, 1080p | Included |
| **Google: Veo 3.1 Lite** | `google/veo-3.1-lite` | $0.0750/s | $0.300 | 720p, 1080p | Optional |
| **Alibaba: HappyWan (up to 45s)** | `alibaba/happywan` | $0.0750/s | $0.375 | 480p, 720p, 1080p | Optional |
| **ByteDance: Seedance 2.6 Flash** | `bytedance/seedance-2.6-flash` | $0.0990/s | $0.495 | 720p, 1080p | Optional |
| **ByteDance: Seedance 2.6 Flash Edit** | `bytedance/seedance-2.6-flash-edit` | $0.1179/s | $0.590 | 720p | Included |
| **Meta: Muse Video 2 Edit** | `meta/muse-video-2-edit` | $0.1500/s | $0.750 | 720p | Included |
| **ByteDance: Seedance 2.6 (up to 4K)** | `bytedance/seedance-2.6` | $0.2463/s | $1.232 | 720p, 1080p, 4K | Optional |

*Failed generations cost $0. Verify live prices anytime at `GET https://genmagic.co/api/v1/models?category=video`.*

## Pay-per-result packs & Studio / Agency plans

One prepaid balance works across the web studio, OpenAI-compatible REST API (`https://genmagic.co/api/v1`), remote MCP server (`https://genmagic.co/api/mcp`), ComfyUI, Make, Zapier, and Remotion:

- **Start free**: [$0.50 verified starter credit (no card)](https://genmagic.co/get-api-key?utm_source=github-agency-kit&utm_medium=readme&utm_campaign=commercial-dec30)
- **Pay-as-you-go packs ($5 to $1,000, valid 12 months, instant PDF VAT invoice)**: [Buy credit pack](https://genmagic.co/pricing?utm_source=github-agency-kit&utm_medium=readme&utm_campaign=commercial-dec30) (Holiday & New Year Bonus through January 1: up to +20% extra credit on $25+ packs)
- **Studio ($49/mo for $55 credit, or $490/yr annual) & Team/Agency ($149/mo for $167 credit, or $1,490/yr annual)**: unlocks up to **100 items per Batch API request**, isolated client brand kits, up to 25 free team seats, and unbranded client handover: [Agency workspace & plans](https://genmagic.co/agencies?utm_source=github-agency-kit&utm_medium=readme&utm_campaign=commercial-dec30)
- **Zero-signup commercial templates**: [Open commercial templates](https://genmagic.co/commercial-templates?utm_source=github-agency-kit&utm_medium=readme&utm_campaign=commercial-dec30)

## Quickstart (CLI)

```bash
# Node.js 18+ (zero dependencies)
node scripts/agency-batch-runner.mjs --model meta/muse-video-2 --clips 20 --seconds 5 --resolution 720p

# Python 3 (zero dependencies)
python3 scripts/agency_batch_runner.py --model bytedance/seedance-2.6-flash --clips 16 --seconds 5 --resolution 720p
```

## License

Code: MIT. Pricing dataset (`datasets/`): CC BY 4.0.

## Automation Integrations

- **MCP Server (`genmagic-mcp@1.2.3`, Official MCP Registry v1.2.3)**: `npx -y genmagic-mcp` (npm) or `uvx genmagic-mcp` (PyPI) for Claude Code, Cursor, Codex, and Gemini CLI with `$0` dry-run estimates, signed 1-click `$100` to `$1,000` `commercial_packs` in `check_balance`, Auto Top-Up monthly caps, and 25 free team seats ([genmagic.co/mcp](https://genmagic.co/mcp?utm_source=github-agency-kit&utm_medium=readme&utm_campaign=commercial-dec30))

- **Zapier (`v1.1.1`, live Dec 30)**: `Estimate Cost (Dry Run)` ($0), `Start Batch`, `Generate Finished Short`, and `Join Video Clips (Free)` at [zapier.com/apps/genmagic/integrations](https://zapier.com/apps/genmagic/integrations)
- **Make (`15 modules`, live Dec 30)**: `Estimate cost` ($0), `Join video clips` ($0), `Create a batch`, and `Make a finished short` at [make.com/en/integrations/genmagic](https://www.make.com/en/integrations/genmagic)
- **DEV.to Engineering Guide**: [How to Build a Spend-Capped AI Video Pipeline Across 43 Models](https://dev.to/genmagic/how-to-build-a-spend-capped-ai-video-pipeline-across-43-models-typescript-python-and-zapier-41dd)
- **Medium Commercial Cost Guide**: [Why Creative Teams Are Dropping $500/Month AI Video Subscriptions for Pay-Per-Result Multi-Model Pipelines in 2027](https://medium.com/@hello_80876/why-creative-teams-are-dropping-500-month-ai-video-subscriptions-for-pay-per-result-multi-model-f00bc4caa1eb)

## Multilingual Commercial Video Studios (10 Languages)

Launch interactive Q1 2027 commercial campaign cost estimation and direct local-currency Stripe checkout (EUR / JPY / KRW Adaptive Pricing, automatic VAT/tax-ID invoices, $50 to $1,000 multi-project packs, Studio & Team plans):

| Language | Interactive Estimator | GenMagic Commercial Studio |
| :--- | :--- | :--- |
| **Deutsch (DE)** | [Estimator auf Deutsch](https://founden-bot.github.io/ai-video-agency-kit/?lang=de) | [KI-Werbevideo & E-Commerce-Studio](https://genmagic.co/de/werbevideo-studio?utm_source=github-agency-kit&utm_medium=readme-de&utm_campaign=multilingual-q1-2027) |
| **Français (FR)** | [Calculateur en français](https://founden-bot.github.io/ai-video-agency-kit/?lang=fr) | [Studio Vidéo Commerciale & E-Commerce](https://genmagic.co/fr/studio-video-commerciale?utm_source=github-agency-kit&utm_medium=readme-fr&utm_campaign=multilingual-q1-2027) |
| **Español (ES)** | [Calculadora en español](https://founden-bot.github.io/ai-video-agency-kit/?lang=es) | [Estudio de Video Comercial y E-Commerce](https://genmagic.co/es/estudio-video-comercial?utm_source=github-agency-kit&utm_medium=readme-es&utm_campaign=multilingual-q1-2027) |
| **日本語 (JP)** | [日本語コスト計算機](https://founden-bot.github.io/ai-video-agency-kit/?lang=ja) | [商用AI動画・EC商品撮影スタジオ](https://genmagic.co/ja/commercial-video-studio?utm_source=github-agency-kit&utm_medium=readme-ja&utm_campaign=multilingual-q1-2027) |
| **한국어 (KR)** | [한국어 비용 계산기](https://founden-bot.github.io/ai-video-agency-kit/?lang=ko) | [상업용 AI 영상·이커머스 스튜디오](https://genmagic.co/ko/commercial-video-studio?utm_source=github-agency-kit&utm_medium=readme-ko&utm_campaign=multilingual-q1-2027) |
| **Portugues (PT/BR)** | [Calculadora em Portugues](https://founden-bot.github.io/ai-video-agency-kit/?lang=pt) | [Estudio de Video Comercial e E-Commerce](https://genmagic.co/pt/estudio-video-comercial?utm_source=github-agency-kit&utm_medium=readme-pt&utm_campaign=multilingual-q1-2027) |
| **Nederlands (NL)** | [Calculator in het Nederlands](https://founden-bot.github.io/ai-video-agency-kit/?lang=nl) | [Commerciele AI Video & Webshop Studio](https://genmagic.co/nl/commerciele-video-studio?utm_source=github-agency-kit&utm_medium=readme-nl&utm_campaign=multilingual-q1-2027) |
| **Italiano (IT)** | [Calcolatore in Italiano](https://founden-bot.github.io/ai-video-agency-kit/?lang=it) | [Studio Video Commerciale ed E-Commerce](https://genmagic.co/it/studio-video-commerciale?utm_source=github-agency-kit&utm_medium=readme-it&utm_campaign=multilingual-q1-2027) |
| **Polski (PL)** | [Kalkulator po polsku](https://founden-bot.github.io/ai-video-agency-kit/?lang=pl) | [Komercyjne Studio Wideo AI i E-Commerce](https://genmagic.co/pl/studio-wideo-komercyjne?utm_source=github-agency-kit&utm_medium=readme-pl&utm_campaign=multilingual-q1-2027) |
| **繁體中文 (ZH-TW)** | [繁體中文成本計算機](https://founden-bot.github.io/ai-video-agency-kit/?lang=zh-tw) | [商用 AI 影片與電商工作室](https://genmagic.co/zh-tw/commercial-video-studio?utm_source=github-agency-kit&utm_medium=readme-zhtw&utm_campaign=multilingual-q1-2027) |

## Run Inside Claude, Cursor, or Gemini CLI (No Local Server Required)

Prefer generating ad variations, SKU product packs, video series, or HeyGen talking avatar batches directly from your AI assistant?

- **Claude Desktop & Claude Code (1-click OAuth 2.1 MCP):** Connect `https://genmagic.co/api/mcp/connect` ([setup guide](https://genmagic.co/claude?utm_source=github&utm_medium=readme&utm_campaign=agency-kit-v124)) to unlock 33 live tools including `create_ad_variations`, `create_product_pack`, `create_video_series`, and `create_avatar_batch`.
- **Focused MCP Endpoints:** Ads (`/api/mcp/ads`), Avatars (`/api/mcp/avatars`, [docs](https://genmagic.co/ai-avatar-mcp?utm_source=github&utm_medium=readme&utm_campaign=agency-kit-v124)), Shorts (`/api/mcp/shorts`), Images (`/api/mcp/images`), Music (`/api/mcp/music`).
- **Google Gemini CLI & Google ADK:** `pip install google-adk-genmagic` ([Gemini setup guide](https://genmagic.co/gemini?utm_source=github&utm_medium=readme&utm_campaign=agency-kit-v124)) to call Veo 3.1, Lyria 4, Nano Banana, Seedance 2.6, and Kling 4.5 on one pay-per-result balance.
- **Perplexity & Live Pricing Comparison:** [Live pay-per-result model pricing](https://genmagic.co/perplexity?utm_source=github&utm_medium=readme&utm_campaign=agency-kit-v124) (from $5 one-time packs, valid 12 months, zero monthly subscription).

## Q1 Production Video API, Volume Credits & Non-ChatGPT IDE MCP (Dec 31, 2026)

- **Production Video API (Omni, Extend & Spend-Capped Batches):** Live per-second pricing and copy-ready TypeScript/curl for audio-guided video (`POST /api/v1/videos/omni`), native Prepend/Continue clip extension (`POST /api/v1/videos/extend`), `estimate_only`, `max_total_cents`, `Idempotency-Key`, and signed webhooks: [Production Video API](https://genmagic.co/production-video-api?utm_source=github&utm_medium=readme&utm_campaign=q1-production-2027).
- **Volume AI Credits ($50 to $1,000) & Q1 Budgets:** Pre-fund $50 to $1,000 in one Stripe checkout (valid 12 months, automatic rate-limit tier unlocks up to 1,000 req/min, up to 25 free team seats, instant VAT/tax-ID invoices, optional Auto Top-Up): [Volume AI Credits & Q1 Calculator](https://genmagic.co/volume-credits?utm_source=github&utm_medium=readme&utm_campaign=q1-production-2027).
- **Non-ChatGPT Coding Agents (Streamable HTTP MCP):** Drop-in configs for [Cline & Roo Code](https://genmagic.co/cline?utm_source=github&utm_medium=readme&utm_campaign=q1-production-2027), [Windsurf Cascade](https://genmagic.co/windsurf?utm_source=github&utm_medium=readme&utm_campaign=q1-production-2027), and [Claude Code](https://genmagic.co/claude-code?utm_source=github&utm_medium=readme&utm_campaign=q1-production-2027).

### Drop-In API Migration & Official SDK Guides

- **Migrating from fal.ai, Replicate, Runway, OpenAI, Kie.ai, or HeyGen:** [Interactive Before/After API Migration Hub](https://genmagic.co/migrate?utm_source=github&utm_medium=readme&utm_campaign=api_migration_2027) and runnable starter repo [founden-bot/genmagic-api-migration-kit](https://github.com/founden-bot/genmagic-api-migration-kit).
- **TypeScript / Next.js & Python SDKs:** [Vercel AI SDK Provider (genmagic-ai-provider@0.3.1)](https://genmagic.co/vercel-ai-sdk?utm_source=github&utm_medium=readme&utm_campaign=api_migration_2027) and [Python SDK (genmagic==0.9.1) + 8 PyPI Agent Frameworks](https://genmagic.co/python-sdk?utm_source=github&utm_medium=readme&utm_campaign=api_migration_2027).

### Live Assistant Hubs & Machine-Readable Pricing
- [Claude & Claude Code](https://genmagic.co/claude) | [Gemini CLI & ADK](https://genmagic.co/gemini) | [Meta AI & Muse 2](https://genmagic.co/meta-ai) | [Perplexity MCP](https://genmagic.co/perplexity) | [Grok & xAI SDK](https://genmagic.co/grok) | [OpenCode](https://genmagic.co/opencode)
- Live CC BY 4.0 pricing brief (<10 KB): [`/media-api-brief.json`](https://genmagic.co/media-api-brief.json) | [`/media-api-brief.md`](https://genmagic.co/media-api-brief.md)

## Video Studio & Post-Production Integrations (Jan 2027)

- **[DaVinci Resolve Edit Script](davinci-resolve/README.md)** (`davinci-resolve/genmagic_resolve.py`): zero-dependency Python script that fetches live video models, runs `$0` upfront cost estimates (`POST /api/v1/estimate`), generates clips from exported stills, and drops finished MP4s directly into your active Resolve Media Pool and Timeline via `DaVinciResolveScript`.
- **Make.com 2027 `$0` Cost Quote & Free Clip-Join Templates** ([genmagic-make-video-blueprints](https://github.com/founden-bot/genmagic-make-video-blueprints)): importable Make blueprints for upfront multi-clip batch quotes (`POST /api/v1/estimate`) and free MP4 stitching with audio mixing (`POST /api/v1/videos/join`).
- **Verified AI Catalog & 6 Remote MCP Servers** (`https://genmagic.co/.well-known/ai-catalog.json`): machine-discoverable MCP Server Cards for `co.genmagic/genmagic-mcp`, `ads`, `avatars`, `shorts`, `images`, and `music`.

## Companion Studio & E-Commerce Kits

- **Blender 4.2+ Extension (Camera Render to Video + VSE Batch):** [founden-bot/genmagic-blender](https://github.com/founden-bot/genmagic-blender) (GPL-3.0-or-later, 1-click Remote Extension Repository `https://raw.githubusercontent.com/founden-bot/genmagic-blender/main/index.json`)
- **Shopify Catalog CSV to Spend-Capped Product Video Batch CLI:** [founden-bot/genmagic-api-migration-kit/tree/main/shopify-csv-batch](https://github.com/founden-bot/genmagic-api-migration-kit/tree/main/shopify-csv-batch)
- **Agency Multi-Variant Ad Matrix CLI (4 Hooks x Multi-Model Spend-Capped Batch):** [ad-matrix/](ad-matrix/) (`node ad-matrix/ad-matrix-batch.mjs --dry-run`)
