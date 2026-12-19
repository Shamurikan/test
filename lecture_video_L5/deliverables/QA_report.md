# QA report
**Checked:** ffprobe of final MP4: H.264 1920x1080 24 fps + AAC, duration 1157.35 s (19:17), matches narration. 47 segments rendered and concatenated. Preview frames of every scene type were viewed during development, plus one frame of the final file (t=400 s).
**Voice:** Fish Audio voice "Ethan", free model `s2.1-pro-free`. All 225 clips were round-trip checked with local Whisper (faster-whisper small.en): mean similarity 0.993; 2 clips re-generated (Totipotent, 1997 sentence). I cannot listen to audio, so naturalness is NOT human-verified; only intelligibility and pronunciation were machine-checked.
**Loudness:** -16.2 LUFS, true peak -1.5 dBFS.
**Not done:** I did not watch the whole final video frame by frame; minor label overlaps remain in a few scenes (s15, s16, s18). No Blender: 3D is procedural Three.js, schematic not anatomically exact.
**Content flags:** Slides give Thomson hESC as 1995 (p.8) and 1998 (p.4); narration uses 1998. Beyond-slides notes (Dolly mtDNA, teratoma, retrovirus rationale, Japan 2026 iPSC approvals) are flagged in the evidence ledger. Lecture micrographs (p.7, p.11) have unknown rights.
