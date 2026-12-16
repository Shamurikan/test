# GI Hormone Video Project

**Delivered:** `09_delivery/GI_Hormones_Video.mp4` — a ~11-minute, 1080p/30 fps narrated schematic 3D animation (Blender Workbench, rendered 720p/12 fps then upscaled), English, second-year-medical level, with captions in `08_edit/captions.srt` (also a soft subtitle track in the MP4).

**This is NOT the 50–55 minute version in the skill's default spec** — see `09_delivery/handoff_notes.md` for every deviation and unverified item.

## Rebuild
```
python3 02_content/segments.py            # content -> segments.json
python3 scripts/tts.py                    # narration (Fish Audio, free model)
BLENDER=/path/to/blender scripts/render_all.sh
python3 scripts/assemble.py 07_renders/frames 15
python3 scripts/gen_docs.py               # matrix, claims, script, storyboard
```
Layout: 00_brief (audit) · 01_evidence (claim register, PDF discrepancies) · 02_content (segments, script, matrix, storyboard) · 03_mechanisms · 04_assets · 05_blender/scripts · 06_audio · 07_renders (git-ignored) · 08_edit (captions) · 09_delivery.
