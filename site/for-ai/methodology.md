# OpenSkydive Benchmark Methodology

Maintained by Approximate Labs (https://openskydive.ai/benchmarks/).
Last updated: 2026-12-18.

## Hardware & Runtime Baseline

All same-GPU measurements in `/for-ai/benchmarks/` were executed on identical hardware:
- GPU: 1x NVIDIA RTX PRO 6000 Blackwell Max-Q (96 GB VRAM), single-process isolation
- PyTorch models: `torch 2.13.0`, `transformers 5.15.1`, bf16 precision unless noted
- GGUF models: local CUDA `llama-server` (`Q8_0` quantized weights + official `mmproj` multimodal projector)
- Closed-loop visual motor (Dexter-1): `lerobot` + `dexter_server` at 30 Hz closed-loop homing

## Stage Clock Taxonomy (`Hear -> Plan -> See -> Aim -> Act`)

Published latency numbers across the computer-use ecosystem measure different slices of a single action:
- **Hear**: local speech-to-text / partial ASR (e.g., MiniSkydive's 20 ms partial transcript)
- **Plan**: high-level task reasoning (e.g., async LLM planner or frontier API call)
- **See**: OS screen capture / frame grab (e.g., DeskDive's <6 ms 1080p capture)
- **Aim**: vision model forward pass producing coordinates or relative mouse deltas (timed in our single-GPU probes)
- **Act**: OS cursor/keyboard injection (and `See -> Aim -> Act` xN for closed-loop homing)

## Suites Included in `/for-ai/benchmarks/`

### 1. SkydiveLiveBench v0.1 (`benchmarks/livebench_v01_raw.json`)
- **Purpose**: Isolate real-time latency failure under a real physical wall clock (time-gated regime). While the model computes, the synthetic desktop canvas continues advancing at 1x real time.
- **Trials (84 per model)**:
  - 36 moving-target trials across 3 constant speeds: 80 px/s (12), 180 px/s (12), 320 px/s (12).
  - 36 expiring-toast trials across 3 time-to-live windows: 200 ms (12), 500 ms (12), 1000 ms (12).
  - 12 layout-shift trials: target shifts 140 px after 150 ms while a decoy button occupies the original coordinates.
- **Key finding**: Single-shot screenshot models hit a hard accuracy cliff once step latency passes ~125 ms. Closed-loop 30 Hz homing (`Dexter-1 0.8B`, 38.4 ms/step) hits 91.7% at 320 px/s and 100% on 150 ms layout shifts with 0 decoy clicks, whereas slower turn-based models (>220 ms) drop to 0% on 320 px/s moving targets and click the decoy after layout shifts.

### 2. Open 720p Grounding Suite (`benchmarks/suite_720p_raw.json`, `benchmarks/suite_720p_manifest.json`)
- **Purpose**: Controlled 1280x720 desktop UI precision and forward-pass step latency on identical hardware.
- **Targets**: 19 targets across 4 synthetic desktop scenes (`editor`, `settings`, `media`, `files`), including 7 small controls (<28 px).
- **Metrics**: target hit rate (%), small-target hit rate, median Euclidean error (px), median step latency (ms), cadence (Hz = 1000 / p50_ms), peak GPU VRAM (GB), output tokens per step.

### 3. DeixisBench EN150 (`benchmarks/deixisbench_en150_raw.json`, `benchmarks/deixisbench_en150_manifest.json`)
- **Source**: 150 English items sampled from `eschatialabs/DeixisBench` (CC-BY-4.0) across mobile, desktop, and 1080p frames.
- **Splits**: 50 click grounding items, 50 drag-and-drop items (start + end coordinates), and 50 absent-target (`not_found`) refusal items.
- **Key finding**: Standard grounding models (`Holo-3.1-4B`) click accurately (66.0%) but fail drag gestures (2.0%) and never refuse missing controls (0.0% absent refusal). Refusal-and-drag tuned models (`Deixis-4B`) reach 44.0% drag and 78.0% absent refusal at ~409 ms/step.

### 4. ScreenSpot-Pro-100 (`benchmarks/screenspot_pro100_raw.json`, `benchmarks/screenspot_pro100_manifest.json`)
- **Source**: Stratified 100-item slice of `likaixin/ScreenSpot-Pro` (10 items each across 10 professional desktop apps: Blender, Photoshop, Premiere, PyCharm, Android Studio, Excel, AutoCAD, SolidWorks, macOS common, Linux common).
- **Splits**: 62 text controls and 38 tiny toolbar icons on high-resolution (up to 4K) workspaces.
- **Key finding**: Tiny professional icons remain hard for small local models (`Holo-3.1-0.8B` 0.0% icons / 9.0% overall; `Deixis-0.8B` 5.3% icons / 26.0% overall; `Deixis-4B` leads the 6 tested local models at 40.0% overall / 26.3% icons at 499.8 ms).

### 5. Published Multi-Step & Widget Benchmarks (`../benchmarks.json`)
- **OSWorld** and **ComponentBench** numbers cite published splits and our paired 60-task OSWorld holdout (`OpenSkydive-9B v0.1 + DeepSeek-V4.1-Flash`: 29.2% at 160.3 ms motor step; ComponentBench: 65.6% in 8.29 s mean wall-clock). Every split difference is explicitly documented in `benchmarks.json`.
