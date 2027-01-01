# GenMagic AI Video & Batch Script for DaVinci Resolve

Generate AI B-roll, animate exported DaVinci Resolve stills (Image-to-Video), run upfront `$0` cost estimates, and execute spend-capped multi-clip batches across 40+ commercial video models (Kling 4.5, Seedance 2.6, Meta Muse Video 2, Veo 3.1, Wan 3.0, FLUX 3.1 Video, MAGI-2), automatically importing finished MP4 files straight into your active **DaVinci Resolve Media Pool and Timeline**.

Zero external Python dependencies (pure Python standard library). Works on macOS, Windows, and Linux.

## Quick Start

1. Get a pay-as-you-go GenMagic API key at [genmagic.co/get-api-key](https://genmagic.co/get-api-key?utm_source=davinci-resolve&utm_medium=integration&utm_campaign=resolve-script) (includes free starter credit; pay per finished clip or enable Auto Top-Up at [genmagic.co/credits](https://genmagic.co/credits?utm_source=davinci-resolve&utm_medium=integration&utm_campaign=resolve-script)).
2. Copy `genmagic_resolve.py` into DaVinci Resolve's Edit Scripts folder:
   - **macOS:** `/Library/Application Support/Blackmagic Design/DaVinci Resolve/Fusion/Scripts/Edit/`
   - **Windows:** `%PROGRAMDATA%\Blackmagic Design\DaVinci Resolve\Fusion\Scripts\Edit\`
   - **Linux:** `/opt/resolve/Fusion/Scripts/Edit/`
3. Or run directly from your terminal (with Resolve open so `ImportMedia` and `AppendToTimeline` drop clips straight into your active project):

```bash
# 1. List live models and current USD prices ($0, no API key needed)
python3 genmagic_resolve.py models

# 2. Estimate a 10-clip commercial batch ($0, no API key needed)
python3 genmagic_resolve.py estimate --model kwaivgi/kling-v4.5-preview --count 10 --duration 5 --resolution 1080p

# 3. Generate a clip from an exported Resolve still frame and append to active Timeline
export GENMAGIC_API_KEY=gm_live_...
python3 genmagic_resolve.py video \
  --prompt "Slow dolly push-in, warm studio rim lighting, subtle steam rising" \
  --model bytedance/seedance-2.6 \
  --image ./exported_still.png \
  --duration 5 --resolution 1080p
```

## License

MIT.
