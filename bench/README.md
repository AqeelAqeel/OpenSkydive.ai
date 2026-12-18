# OpenSkydive Open Benchmark Harness (`bench/`)

Reproducible single-GPU component probes used to generate the same-hardware model tables and charts on [openskydive.ai/benchmarks](https://openskydive.ai/benchmarks/).

All results published on the site run on identical hardware (**1x NVIDIA RTX PRO 6000 Blackwell Max-Q, 96 GB**) so speed and accuracy are directly comparable across PyTorch `bf16` and quantized `llama.cpp` GGUF models.

## Suites included

| Suite | Flag | Items | What it tests |
| --- | --- | ---: | --- |
| **Open 720p Grounding** | `--suite 720p` | 19 | Controlled 1280x720 desktop UI clicks across 4 synthetic scenes (`site/assets/bench/suite_720p/`), including 7 small controls (<28 px). |
| **Live Reaction Probe** | `--suite livebench` | 84 | Synthetic physical-clock latency diagnostic (`livebench_engine.py`): 36 moving targets (80/180/320 px/s), 36 expiring toasts (200/500/1000 ms), and 12 layout shifts (150 ms + decoy button). |
| **DeixisBench EN150** | `--suite deixisbench` | 150 | Stratified English slice of [`eschatialabs/DeixisBench`](https://huggingface.co/datasets/eschatialabs/DeixisBench) (CC-BY-4.0): 50 clicks, 50 drags, 50 missing-target refusals. Exact item IDs in `site/for-ai/benchmarks/deixisbench_en150_manifest.json`. |
| **ScreenSpot-Pro-100** | `--suite screenspot-pro` | 100 | Stratified 10-app slice of [`likaixin/ScreenSpot-Pro`](https://huggingface.co/datasets/likaixin/ScreenSpot-Pro) (62 text + 38 tiny toolbar icons across Blender, Photoshop, Premiere, PyCharm, Android Studio, Excel, AutoCAD, SolidWorks, macOS, Linux). Exact item IDs in `site/for-ai/benchmarks/screenspot_pro100_manifest.json`. |

> **Note:** End-to-end multi-step desktop workflows (**OSWorld**) and live browser widgets (**ComponentBench**) require full VM environments and are documented separately on [openskydive.ai/benchmarks](https://openskydive.ai/benchmarks/) and [openskydive.ai/research](https://openskydive.ai/research/).

## Quickstart (any OpenAI-compatible local server)

Point `run_bench.py` at any vision model served via `llama-server`, `vLLM`, `SGLang`, or `Ollama`:

```bash
pip install pillow requests
python3 bench/run_bench.py \
  --suite 720p \
  --endpoint http://127.0.0.1:8080/v1/chat/completions \
  --model my-local-model \
  --out my_720p_result.json

python3 bench/run_bench.py \
  --suite livebench \
  --endpoint http://127.0.0.1:8080/v1/chat/completions \
  --model my-local-model \
  --out my_livebench_result.json
```

## Submitting results via PR

1. Run the probe and save your raw JSON output.
2. Include your exact GPU, precision/quantization, runtime version, and resolution/cropping mode.
3. Open a PR on [approximatelabs/OpenSkydive.ai](https://github.com/approximatelabs/OpenSkydive.ai) — maintainers will verify and re-run open-weight models on our canonical RTX PRO 6000 for the apples-to-apples leaderboard.
