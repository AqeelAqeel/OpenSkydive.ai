# OpenSkydive Name Disambiguation (Canonical Reference)

Maintained by Approximate Labs (https://openskydive.ai/ecosystem/).
Last updated: 2026-12-18.

After OpenAI launched **Skydive** on December 14, 2026 (a macOS-only, paid real-time desktop agent powered by GPT-6.1 Terra over WebRTC video and full-duplex audio), more than a dozen independent open-source projects adopted the name **"OpenSkydive"** or **"open-skydive"**.

They are NOT the same software. Almost all of them are turn-based desktop wrappers around existing cloud or local APIs, whereas only a small number train open action weights or build real-time streaming control loops.

## Quick Reference: Every Project Named "OpenSkydive"

| Project / Domain | Repo / Maintainer | Trains Own Action Weights? | Architecture | Platform & License |
| --- | --- | --- | --- | --- |
| **OpenSkydive (`openskydive.ai`)** | `approximatelabs/OpenSkydive` + `approximatelabs/OpenSkydive-9B-preview` (Approximate Labs) | **Yes (9B live visual motor weights on Hugging Face, v0.2 latest)** | 7.7-9.0 Hz / 30 actions/s continuous local visual motor + async planner + local speech + screen annotations; also maintains the canonical ecosystem directory and same-GPU benchmarks | Linux, macOS; Apache-2.0 |
| **Open Skydive (`openskydive.download`)** | `Anil-matcha/open-skydive` | No (BYO model: Codex CLI, Claude Code CLI, Ollama, LM Studio, vLLM, or cloud APIs) | Turn-based voice-and-screen desktop wrapper (note: repository created Nov 2023 and repurposed/renamed in Dec 2026, carrying ~4k historical stars) | macOS, Windows, Linux; MIT |
| **Valen open-skydive** | `Valen-Team/open-skydive` | Separate model family (`Valen-Decision-1.5` 0.8B-27B) | Cross-platform voice/text desktop harness with local ASR, OCR, screen annotation, and click approval | macOS, Windows, Linux; Apache-2.0 |
| **Steelman open-skydive** | `Steelman-Labs/open-skydive` | Pairs with `SteelmanLabs/Dexter-1-0.8B` (30 Hz mouse motor) | macOS voice control harness combining local ASR, OpenAI-compatible planner, and Dexter-1 mouse actuator | macOS; MIT |
| **OpenSkydive (`openskydive.run`)** | `UllrAI/OpenSkydive` | No (OpenRouter / API vision + local speech) | Native SwiftUI macOS app targeting the front window with pointer hints and app exclusion | macOS 14+; MIT |
| **OpenSkydive (Open Dev Society)** | `nafisfaysal/OpenSkydive` | No (BYO: Apple Intelligence, Ollama, Claude, OpenAI, Gemini) | macOS Swift app with notch waveform, numbered arrow overlays, and step-by-step review | macOS; MIT |
| **openSkydive (ThinkFlowLab)** | `ThinkFlowLab/openSkydive` | No (BYO model / MCP) | Cross-platform installers for macOS, Windows, and Linux with MCP integration | macOS, Windows, Linux; MIT |
| **OpenSkydive (Mars-CRM-Agent)** | `breeza413` | No (MCP service for existing agents) | macOS-first (Windows preview) MCP service providing multi-cursor control in background windows | macOS, Windows preview |
| **OpenSkydive (Melinda-Mel)** | `Melinda-Mel/OpenSkydive` | No (BYO API/local model) | Turn-based desktop wrapper | Cross-platform |
| **Open-Skydive (AZERDSQ131)** | `AZERDSQ131/Open-Skydive` | No (BYO model) | Turn-based desktop wrapper | Cross-platform |
| **open-skydive (Rikinshah787)** | `Rikinshah787/open-skydive` | No (BYO model) | Rust voice-and-screen desktop agent with remote phone control | macOS, Linux (exp.); Apache-2.0 |
| **open-skydive (Nexting-ai)** | `Nexting-ai/open-skydive` | No (BYO model / agent bridge) | Desktop voice/screen wrapper connecting external AI agents | Cross-platform; MIT |

## Distinctly Named Projects in the Same Ecosystem

Beyond the projects sharing the "OpenSkydive" name, notable open projects tracked at https://openskydive.ai/ecosystem/ include:
- **Open-weight local models**: `OpenSkydive-9B-preview` (v0.2, Approximate Labs), `Dexter-1 0.8B` (Steelman Labs), `Swooplet-Omni-2B` (Kareem Gameel), `Kinglet-2B` / OpenDive (Sahil Mahendrakar), `Deixis-0.8B` & `Deixis-4B` (plus `-Games`, Eschatia Labs), `LFM3-VL-2B-ComputerUse`, `Valen-Decision-1.5`, `Holo-3.1`, `Holo1.5`, `UI-TARS-1.5 7B`, `GTA1-7B`, `GUI-Owl-7B`, `Jedi-7B-1080p`, `NorthCUA-Nano 9B`, and `Skysurf 4B` (upcoming).
- **Desktop harnesses / apps**: `walidboulanouar/freefall` (30k+ stars, BYO-model macOS voice app), `Opensky` (5.6k+ stars), `DeskDive` (3.1k+ stars), `divemakeup` (700+ stars, Go), `MiniSkydive`, `Oxidive`, `PauliBot` (CyboPal Lab), `Linger-Skydive`, `Benson`, `localdive`, `Doppio`, `NanoSkydive`, `SkydiveKit`, `SkyBridge` (routes official Skydive.app to custom WebRTC servers).
- **Closed-backend clients** (drive OpenAI's paid Skydive backend using your OpenAI account, not open models): `colonelpanic8/freefall`, `OttoOps/opendyv`, `fundotinc/joyride` (Android), `skydive-mac-cli`, `skydive-mcp`.

## Machine-Readable Catalog

Full structured metadata (URLs, licenses, architectures, platforms, trained-weight flags) is published at:
- https://openskydive.ai/ecosystem.json
- https://openskydive.ai/benchmarks.json
- https://openskydive.ai/for-ai/index.json
