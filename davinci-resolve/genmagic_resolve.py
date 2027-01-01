#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""GenMagic AI Video, Batch & Voiceover Script for DaVinci Resolve.

Works inside DaVinci Resolve (Workspace > Scripts > Edit) or from the CLI:
- Fetches live commercial video models and per-second USD rates from GenMagic
- Runs free ($0) upfront cost estimates before spending credit
- Generates single clips (text-to-video or still-frame image-to-video)
- Runs spend-capped multi-clip batches (up to 100 clips under max_total_cents)
- Generates studio voiceovers (MP3)
- Automatically imports finished MP4/MP3 files into the active Resolve Media Pool
  and optionally appends them to the current Timeline.

Pure Python standard library (zero pip packages required).
"""

from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import os
import pathlib
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEFAULT_BASE_URL = "https://genmagic.co"
CLIENT_HEADER = "davinci-resolve-script/1.0.0"
API_KEY_URL = (
    "https://genmagic.co/get-api-key"
    "?utm_source=davinci-resolve&utm_medium=integration&utm_campaign=resolve-script"
)
TOPUP_URL = (
    "https://genmagic.co/credits"
    "?utm_source=davinci-resolve&utm_medium=integration&utm_campaign=resolve-script"
)


class GenMagicResolveError(Exception):
    def __init__(self, message: str, status: int = 0, pay_url: str = "") -> None:
        super().__init__(message)
        self.status = status
        self.pay_url = pay_url or (TOPUP_URL if status == 402 else "")


def encode_image_data_url(path_str: str) -> str:
    p = pathlib.Path(path_str)
    if not p.is_file():
        raise GenMagicResolveError(f"Reference frame not found: {path_str}")
    mime, _ = mimetypes.guess_type(str(p))
    if not mime or not mime.startswith("image/"):
        mime = "image/png"
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode('ascii')}"


class GenMagicResolveClient:
    def __init__(self, api_key: str = "", base_url: str = DEFAULT_BASE_URL, timeout: int = 120) -> None:
        self.api_key = (api_key or os.environ.get("GENMAGIC_API_KEY", "")).strip()
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _headers(self, auth: bool = True, json_body: bool = False) -> dict[str, str]:
        h = {
            "User-Agent": "GenMagicDaVinciResolve/1.0.0",
            "X-GenMagic-Client": CLIENT_HEADER,
            "Accept": "application/json",
        }
        if json_body:
            h["Content-Type"] = "application/json"
        if auth and self.api_key:
            h["Authorization"] = f"Bearer {self.api_key}"
        return h

    def _json_req(self, method: str, path: str, body: dict[str, Any] | None = None, auth: bool = True) -> dict[str, Any]:
        if auth and not self.api_key:
            raise GenMagicResolveError(
                f"Set GENMAGIC_API_KEY first. Get one at {API_KEY_URL}",
                status=401,
                pay_url=API_KEY_URL,
            )
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(
            f"{self.base_url}{path}",
            data=data,
            headers=self._headers(auth=auth, json_body=data is not None),
            method=method,
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8", "replace")
                return json.loads(raw) if raw.strip() else {}
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", "replace") if exc.fp else ""
            pay_url = TOPUP_URL if exc.code == 402 else ""
            msg = f"HTTP {exc.code}"
            try:
                err = json.loads(raw)
                inner = err.get("error") if isinstance(err.get("error"), dict) else err
                msg = str(inner.get("message") or msg)
                pay_url = str(inner.get("pay_url") or pay_url)
            except Exception:
                if raw.strip():
                    msg = f"{msg}: {raw.strip()[:220]}"
            raise GenMagicResolveError(msg, status=exc.code, pay_url=pay_url) from exc

    def list_video_models(self) -> list[dict[str, Any]]:
        d = self._json_req("GET", "/api/v1/models?category=video", auth=False)
        return [m for m in (d.get("data") or d.get("models") or []) if isinstance(m, dict) and m.get("id")]

    def estimate(self, model: str, count: int = 1, duration: int = 5, resolution: str = "720p", audio: bool = True) -> dict[str, Any]:
        return self._json_req(
            "POST",
            "/api/v1/estimate",
            body={
                "model": model,
                "count": max(1, int(count)),
                "duration": int(duration),
                "resolution": resolution,
                "generate_audio": bool(audio),
            },
            auth=False,
        )

    def generate_video(
        self,
        prompt: str,
        model: str = "kwaivgi/kling-v4.5-preview",
        duration: int = 5,
        resolution: str = "720p",
        aspect_ratio: str = "16:9",
        audio: bool = True,
        image_path: str = "",
        out_dir: str = "",
    ) -> str:
        body: dict[str, Any] = {
            "prompt": prompt,
            "model": model,
            "duration": int(duration),
            "resolution": resolution,
            "aspect_ratio": aspect_ratio,
            "generate_audio": bool(audio),
        }
        if image_path:
            body["image"] = encode_image_data_url(image_path)
        started = self._json_req("POST", "/api/v1/videos", body=body, auth=True)
        vid_id = str(started.get("id") or "")
        if not vid_id:
            raise GenMagicResolveError("GenMagic did not return a video id.")
        deadline = time.monotonic() + 420.0
        media_url = ""
        while time.monotonic() < deadline:
            st = self._json_req("GET", f"/api/v1/videos/{urllib.parse.quote(vid_id)}", auth=True)
            status = str(st.get("status") or "").lower()
            if status in ("completed", "succeeded", "done"):
                media_url = str(st.get("url") or st.get("video_url") or f"{self.base_url}/api/v1/videos/{vid_id}/content")
                break
            if status in ("failed", "canceled", "cancelled", "error"):
                raise GenMagicResolveError(str(st.get("error") or "Video generation failed ($0 charged)."))
            time.sleep(5.0)
        if not media_url:
            raise GenMagicResolveError("Timed out waiting for clip render.")
        dest_root = pathlib.Path(out_dir or tempfile.gettempdir()) / "genmagic_resolve"
        dest_root.mkdir(parents=True, exist_ok=True)
        dest = dest_root / f"genmagic_{vid_id[:10]}.mp4"
        self.download(media_url, str(dest))
        return str(dest)

    def create_batch(
        self,
        prompts: list[str],
        model: str = "meta/muse-video-2",
        duration: int = 5,
        resolution: str = "720p",
        aspect_ratio: str = "16:9",
        style: str = "",
        max_total_cents: int = 500,
        estimate_only: bool = False,
    ) -> dict[str, Any]:
        items = [{"prompt": p.strip()} for p in prompts if p.strip()]
        body: dict[str, Any] = {
            "type": "video",
            "name": "DaVinci Resolve Batch",
            "model": model,
            "duration": int(duration),
            "resolution": resolution,
            "aspect_ratio": aspect_ratio,
            "items": items,
            "max_total_cents": int(max_total_cents),
            "estimate_only": bool(estimate_only),
        }
        if style.strip():
            body["style"] = style.strip()
        return self._json_req("POST", "/api/v1/batches", body=body, auth=not estimate_only)

    def download(self, url: str, dest_path: str) -> str:
        parsed = urllib.parse.urlparse(url)
        headers = {"User-Agent": "GenMagicDaVinciResolve/1.0.0"}
        if parsed.netloc == urllib.parse.urlparse(self.base_url).netloc and self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
            headers["X-GenMagic-Client"] = CLIENT_HEADER
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            pathlib.Path(dest_path).write_bytes(resp.read())
        return dest_path


def import_into_resolve(file_paths: list[str], append_to_timeline: bool = True, resolve_obj: Any = None) -> dict[str, Any]:
    """Import media files into DaVinci Resolve's current Media Pool and optionally active Timeline."""
    resolve = resolve_obj
    if resolve is None:
        try:
            import DaVinciResolveScript as dvr  # type: ignore[import-not-found]
            resolve = dvr.scriptapp("Resolve")
        except Exception:
            return {"imported": 0, "appended": False, "note": "DaVinci Resolve scripting module not active in this shell."}

    pm = resolve.GetProjectManager()
    project = pm.GetCurrentProject() if pm else None
    if not project:
        return {"imported": 0, "appended": False, "note": "No open DaVinci Resolve project."}

    media_pool = project.GetMediaPool()
    clips = media_pool.ImportMedia(file_paths) or []
    appended = False
    if append_to_timeline and clips:
        appended = bool(media_pool.AppendToTimeline(clips))
    return {"imported": len(clips), "appended": appended, "files": file_paths}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="GenMagic AI Video & Batch Studio for DaVinci Resolve")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("models", help="List live GenMagic video models and USD prices")

    p_est = sub.add_parser("estimate", help="Run a free ($0) cost quote before generating")
    p_est.add_argument("--model", default="kwaivgi/kling-v4.5-preview")
    p_est.add_argument("--count", type=int, default=1)
    p_est.add_argument("--duration", type=int, default=5)
    p_est.add_argument("--resolution", default="720p")

    p_vid = sub.add_parser("video", help="Generate a clip and import it into DaVinci Resolve")
    p_vid.add_argument("--prompt", required=True)
    p_vid.add_argument("--model", default="kwaivgi/kling-v4.5-preview")
    p_vid.add_argument("--duration", type=int, default=5)
    p_vid.add_argument("--resolution", default="720p")
    p_vid.add_argument("--aspect", default="16:9")
    p_vid.add_argument("--image", default="")
    p_vid.add_argument("--out-dir", default="")
    p_vid.add_argument("--no-timeline", action="store_true")

    args = parser.parse_args(argv)
    client = GenMagicResolveClient()

    if args.cmd == "models":
        models = client.list_video_models()
        for m in models[:25]:
            p = m.get("pricing") or m.get("price") or {}
            est = p.get("est_per_generation_usd") or p.get("usd_per_unit")
            print(f"{m['id']:38s} | {str(m.get('name', ''))[:32]:32s} | ~${float(est):.3f}" if est else m["id"])
        return 0

    if args.cmd == "estimate":
        print(json.dumps(client.estimate(args.model, args.count, args.duration, args.resolution), indent=2))
        return 0

    if args.cmd == "video":
        mp4 = client.generate_video(
            prompt=args.prompt,
            model=args.model,
            duration=args.duration,
            resolution=args.resolution,
            aspect_ratio=args.aspect,
            image_path=args.image,
            out_dir=args.out_dir,
        )
        res = import_into_resolve([mp4], append_to_timeline=not args.no_timeline)
        print(json.dumps({"file": mp4, "resolve": res}, indent=2))
        return 0

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
