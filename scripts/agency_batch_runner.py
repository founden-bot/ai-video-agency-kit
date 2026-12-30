#!/usr/bin/env python3
"""
Zero-dependency Python commercial AI video campaign cost estimator & spend-capped Batch payload generator.
Reads live rates from https://genmagic.co/api/v1/models?category=video.
"""
import argparse, json, math, os, sys, urllib.request


def fetch_video_models():
    with urllib.request.urlopen("https://genmagic.co/api/v1/models?category=video", timeout=20) as r:
        data = json.loads(r.read().decode("utf-8"))
    return data.get("data") or data.get("models") or data


def main():
    parser = argparse.ArgumentParser(description="Quote commercial AI video batches against GenMagic live pricing.")
    parser.add_argument("--model", default="bytedance/seedance-2.6-flash")
    parser.add_argument("--clips", type=int, default=16)
    parser.add_argument("--seconds", type=int, default=5)
    parser.add_argument("--resolution", default="720p")
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()

    models = fetch_video_models()
    model = next((m for m in models if m.get("id") == args.model), None)
    if not model:
        print(f"Model {args.model} not found.", file=sys.stderr)
        sys.exit(1)

    p = model.get("pricing") or {}
    v = p.get("video") or {}
    rate_map = v.get("usd_per_second") or {}
    rate = float(rate_map.get(args.resolution, p.get("usd_per_unit") or 0.075))
    total_usd = args.clips * args.seconds * rate
    max_cents = math.ceil(total_usd * 100 * 1.1)

    out = {
        "model_id": model["id"],
        "model_name": model.get("name"),
        "clips": args.clips,
        "seconds": args.seconds,
        "resolution": args.resolution,
        "live_usd_per_second": round(rate, 5),
        "estimated_total_usd": round(total_usd, 2),
        "recommended_max_total_cents": max_cents,
        "batch_tier": "Studio ($49/mo) or Team & Agency ($149/mo): up to 100 items/batch" if args.clips > 12 else "Pay-As-You-Go ($5+ packs, valid 12 months)",
        "pricing_url": "https://genmagic.co/pricing?utm_source=github-agency-kit&utm_medium=python-cli&utm_campaign=commercial-dec30",
        "batch_payload_preview": {
            "type": "video",
            "model": model["id"],
            "estimate_only": True,
            "max_total_cents": max_cents,
            "items": [
                {"prompt": f"Commercial video variant {i+1}", "duration": args.seconds, "resolution": args.resolution}
                for i in range(min(args.clips, 3))
            ],
        },
    }

    if args.as_json:
        print(json.dumps(out, indent=2))
    else:
        print(f"{out['model_name']} ({out['model_id']}): {args.clips} x {args.seconds}s @ {args.resolution} = ${out['estimated_total_usd']:.2f} (${rate:.4f}/s)")
        print(f"Recommended tier: {out['batch_tier']}")
        print(f"Funding & packs:  {out['pricing_url']}")


if __name__ == "__main__":
    main()
