# Phase 0 — Environment and input audit (2026-12-15)

## Inputs
| Item | Role |
|---|---|
| GI-Hormone-Video-Studio-Claude-Skill.zip | Workflow, templates, scripts, master brief |
| GIT_Hormones_Merged.pdf (2 pp.) | Course-specific student summary ("each hormone appears once"). Emphasis source only; NOT treated as authoritative (see 01_evidence/pdf_vs_brief_discrepancies.md) |

## Tools (actually checked)
| Tool | Status |
|---|---|
| File creation, Python 3.13, numpy, Pillow | Available |
| FFmpeg 6.1.1 | Available |
| Blender 5.3.1 (linux-x64) | Downloaded and runs headless (`--version` OK). Lives in session scratch only; not committed |
| GPU | None detected (4 CPU cores, 15 GB RAM) |
| Audio: Fish Audio API (proxy-authenticated) | Host connected; TTS NOT yet tested |
| Web research | Not yet used (Phase 1 pending) |

## Limits
- 50-55 min 1080p30 on 4 CPU cores is not realistic with Cycles; EEVEE/Workbench software rendering must be tested before committing to a render plan.
- Nothing has been rendered. Status: **bootstrapped, not rendered**.
