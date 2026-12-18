#!/usr/bin/env python3
"""Open, reproducible CLI runner for OpenSkydive 720p and Live Reaction probes.

Works against any OpenAI-compatible vision endpoint (llama-server, vLLM, SGLang, Ollama).
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import math
import re
import statistics
import time
import urllib.request
from pathlib import Path

from PIL import Image

from livebench_engine import H as LB_H, W as LB_W, evaluate_single_shot

ROOT = Path(__file__).resolve().parent.parent
SUITE_720P = ROOT / "site/assets/bench/suite_720p/manifest.json"

SYSTEM_PROMPT = (
    'You are a GUI grounding model. Respond ONLY with JSON normalized 0-1000 '
    'coordinates for the target element: {"x": <int>, "y": <int>}.'
)


def call_openai_vision(endpoint: str, model: str, im: Image.Image, prompt: str, api_key: str = "") -> tuple[tuple[float, float] | None, float]:
    w, h = im.size
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=92)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    body = {
        "model": model,
        "temperature": 0,
        "max_tokens": 32,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": [
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
                    {"type": "text", "text": f"Click on: {prompt}"},
                ],
            },
        ],
    }
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    req = urllib.request.Request(endpoint, json.dumps(body).encode("utf-8"), headers)
    ts = time.perf_counter()
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.load(resp)
    dt_ms = (time.perf_counter() - ts) * 1000.0
    txt = (data["choices"][0]["message"].get("content") or "").strip()
    m = (
        re.search(r'"x"\s*:\s*([0-9.]+).*?"y"\s*:\s*([0-9.]+)', txt, re.S)
        or re.search(r"\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\)", txt)
        or re.search(r"\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]", txt)
    )
    if not m:
        return None, dt_ms
    x, y = float(m.group(1)), float(m.group(2))
    if x <= 1000 and y <= 1000:
        return ((x / 1000.0) * w, (y / 1000.0) * h), dt_ms
    return (x, y), dt_ms


def run_720p(endpoint: str, model: str, api_key: str) -> dict:
    manifest = json.loads(SUITE_720P.read_text(encoding="utf-8"))
    img_dir = SUITE_720P.parent
    hits = small_hits = 0
    lats, errs, per_target = [], [], []
    # Warmup
    first = manifest["targets"][0]
    first_img = Image.open(img_dir / Path(first["image"]).name).convert("RGB")
    for _ in range(2):
        call_openai_vision(endpoint, model, first_img, first["prompt"], api_key)

    for t in manifest["targets"]:
        im = Image.open(img_dir / Path(t["image"]).name).convert("RGB")
        pt, dt = call_openai_vision(endpoint, model, im, t["prompt"], api_key)
        lats.append(dt)
        b = t["bbox_px"]
        hit = pt is not None and (b[0] <= pt[0] <= b[2] and b[1] <= pt[1] <= b[3])
        err = math.hypot(pt[0] - t["center_px"][0], pt[1] - t["center_px"][1]) if pt else 9999.0
        errs.append(err)
        if hit:
            hits += 1
            if t["size_bucket"] == "small":
                small_hits += 1
        per_target.append({"id": t["id"], "hit": hit, "err_px": round(err, 1), "latency_ms": round(dt, 1)})

    p50 = statistics.median(lats)
    return {
        "suite": "openskydive_suite_720p",
        "model": model,
        "hits": f"{hits}/{len(manifest['targets'])}",
        "hit_rate_pct": round(100.0 * hits / len(manifest["targets"]), 1),
        "small_hits": f"{small_hits}/7",
        "latency_p50_ms": round(p50, 1),
        "hz_equiv": round(1000.0 / p50, 2),
        "median_err_px": round(statistics.median(errs), 1),
        "per_target": per_target,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Run OpenSkydive open component probes.")
    ap.add_argument("--suite", choices=["720p", "livebench"], required=True)
    ap.add_argument("--endpoint", required=True, help="OpenAI-compatible /v1/chat/completions URL")
    ap.add_argument("--model", required=True, help="Model name")
    ap.add_argument("--api-key", default="", help="Optional Bearer token")
    ap.add_argument("--out", default="", help="Optional output JSON path")
    args = ap.parse_args()

    if args.suite == "720p":
        res = run_720p(args.endpoint, args.model, args.api_key)
    else:
        def pred(im, prompt):
            return call_openai_vision(args.endpoint, args.model, im, prompt, args.api_key)
        res = evaluate_single_shot(args.model, args.endpoint, "OpenAI-compatible HTTP", pred)

    txt = json.dumps(res, indent=2)
    if args.out:
        Path(args.out).write_text(txt, encoding="utf-8")
        print(f"Wrote {args.out}")
    else:
        print(txt)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
