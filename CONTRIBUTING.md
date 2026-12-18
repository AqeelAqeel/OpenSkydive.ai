# Contributing to openskydive.ai

Thanks for helping improve [openskydive.ai](https://openskydive.ai). We welcome PRs for UI polish, mobile/desktop layout fixes, accessibility improvements, ecosystem updates, and reproducible benchmarks.

## Ways to contribute

### 1. UI, typography & layout improvements
- Shared styles live in `site/assets/site.css` (home + shell) and `site/assets/reference.css` (inner pages, charts, directory, tables).
- Keep the site fast, static, and dependency-free (no heavy JS frameworks or build toolchains).
- Check both desktop (`1440px`) and mobile (`390px`) viewports for zero horizontal overflow, legible contrast, and crisp focus rings.
- Preserve the orange canopy mark (`site/assets/mark.svg`) in the header and favicons.
- If you edit `site/assets/site.css`, `site/assets/reference.css`, `site/assets/site.js`, or `site/assets/ecosystem.js`, bump the `?v=` query parameter in the HTML pages so browsers pick up the update immediately.

### 2. Adding or correcting an Ecosystem project
- Edit both `site/ecosystem/index.html` and `site/ecosystem.json` so human and machine-readable views stay in sync.
- Be accurate about whether a project **trains its own action weights** (`data-weights="true"`) or is a **bring-your-own-model shell/wrapper** (`data-weights="false"`), its license, and supported platforms (`data-os="macos windows linux"`).
- If a project shares the name "OpenSkydive", also add a row to `site/for-ai/disambiguation.md`.

### 3. Submitting benchmark updates
- Include exact hardware, runtime/precision (e.g., PyTorch bf16 vs. llama.cpp Q8_0 GGUF), resolution/cropping mode, and what stage of `Hear -> Plan -> See -> Aim -> Act` your latency measures.
- Update `site/benchmarks/index.html`, `site/benchmarks.json`, and raw outputs under `site/for-ai/benchmarks/` (then refresh `site/for-ai/index.json` checksums).

## Writing style

Keep copy direct, concrete, and plain-spoken:
- Prefer specific measurements, links, and honest caveats over hype.
- Avoid filler marketing copy, jargon walls, and em dashes.

## PR checklist

1. Run `python3 scripts/validate.py` and confirm it exits `0`.
2. Preview locally with `python3 -m http.server 8000 --directory site` at desktop and mobile widths.
3. Include before/after screenshots in your PR description for any visual or layout change.
