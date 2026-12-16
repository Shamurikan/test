# Handoff notes — status per deliverable
| Item | Status |
|---|---|
| Final MP4 (10 min 58 s, H.264 1920×1080, 30 fps, AAC, soft English subtitles) | Completed. Spot-checked 2 frames and the stream metadata; the full video was NOT watched end to end |
| Blender scripts (reproducible) | Completed: 05_blender/scripts/render_segment.py |
| Editable .blend project | Not generated (scenes are built from script each run) |
| Narration script, storyboard, coverage matrix | Completed (02_content) |
| Claim/source register | Generated, but every claim is VERIFY: written from standard textbook knowledge, NOT checked against cited sources this session |
| Graphs | Not generated (no sourced data; see 03_mechanisms/graph-specs/graph_status.md) |
| Captions | Completed: 08_edit/captions.srt (timing proportional to sentence length, not forced-aligned) |
| Asset/license manifest | Completed (04_assets/asset_manifest.csv) |

## Deviations from the skill's default spec
- Runtime ~11 min, not 50–55 min. Several topics are compressed (GLP-2/PYY/oxyntomodulin share one segment; neurocrines one segment).
- Rendered at 1280×720, 12 fps with Blender Workbench (studio lighting), then upscaled to 1080p and blended to 30 fps. Not photoreal; CPU-only machine.
- Scientific review gate NOT passed (no source verification). Do not use for teaching without a faculty/textbook check.
- Narration: Fish Audio free model, default voice; check the free tier's licence terms for public use. Pronunciation not reviewed.
- One frame in segment s08 failed to decode (corrupt PNG) and was skipped.
- Cosmetic: the classification chip at the top left clips its text on longer labels.
- Anatomy is schematic and not to scale (stated on screen).
- Your PDF's non-GI hormones, insulin/glucagon, somatostatin etc. are reclassified per the skill; see 01_evidence/pdf_vs_brief_discrepancies.md.
