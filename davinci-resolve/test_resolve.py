#!/usr/bin/env python3
"""Unit and live-API tests for GenMagic DaVinci Resolve script."""

import pathlib
import sys
import types
import unittest

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from genmagic_resolve import GenMagicResolveClient, GenMagicResolveError, TOPUP_URL, import_into_resolve


class TestDaVinciResolveScript(unittest.TestCase):
    def test_live_models_and_zero_cost_estimate(self) -> None:
        client = GenMagicResolveClient()
        models = client.list_video_models()
        self.assertGreaterEqual(len(models), 20)
        est = client.estimate(model="kwaivgi/kling-v4.5-preview", count=4, duration=5, resolution="1080p")
        self.assertIsInstance(est, dict)
        self.assertTrue(any(k in est for k in ("total_usd", "total_cents", "estimated_usd", "est_total_usd")))

    def test_resolve_media_pool_import_and_append(self) -> None:
        calls = []

        class FakeMediaPool:
            def ImportMedia(self, files):
                calls.append(("import", files))
                return [{"name": f} for f in files]

            def AppendToTimeline(self, clips):
                calls.append(("append", len(clips)))
                return True

        fake_resolve = types.SimpleNamespace(
            GetProjectManager=lambda: types.SimpleNamespace(
                GetCurrentProject=lambda: types.SimpleNamespace(
                    GetMediaPool=lambda: FakeMediaPool()
                )
            )
        )
        res = import_into_resolve(["/tmp/clip1.mp4", "/tmp/clip2.mp4"], append_to_timeline=True, resolve_obj=fake_resolve)
        self.assertEqual(res["imported"], 2)
        self.assertTrue(res["appended"])
        self.assertEqual(calls[0][0], "import")
        self.assertEqual(calls[1], ("append", 2))

    def test_402_has_topup_url(self) -> None:
        err = GenMagicResolveError("Low credit", status=402)
        self.assertEqual(err.pay_url, TOPUP_URL)


if __name__ == "__main__":
    unittest.main(verbosity=2)
