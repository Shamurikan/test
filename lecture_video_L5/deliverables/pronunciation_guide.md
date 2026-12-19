# Pronunciation guide (what was sent to the TTS vs. what is shown on screen)

Each narration sentence was synthesised separately. Terms the voice initially misread were respelled; the on-screen caption/transcript always shows the normal written form.

| Written form (captions) | Sent to TTS as | Why |
|---|---|---|
| c-Myc | "C Myc" | "c-Myc" was read as "C-Mike"; "see-mick" as "Cemuch" |
| Oct4 / Oct3/4 | "Oct four" / "Oct three four" | digits spelled out |
| Sox2, Sox9, Sox17 | "Sox two", "Sox nine", "Sox seventeen" | digits spelled out |
| Klf4 | "K L F four" | letters spelled |
| SSEA-4 | "S S E A four" | letters spelled |
| LIN28 | "Lin twenty-eight" | digits spelled out |
| β-III tubulin | "beta three tubulin" | |
| TGF-β, FGF | "T G F beta", "F G F" | letters spelled |
| iPS / iPSC | "I P S" | letters spelled |
| 1981 … 2026 | "nineteen eighty-one" … "two thousand twenty-six" | years read as words |
| 37 °C and 5% CO₂ | "thirty-seven degrees Celsius and five percent carbon dioxide" | |
| Totipotent (one clip only, "Totipotent: everything. Pluripotent: …") | "Toe-tipotent" | the plain spelling came back as Cotipodent / Tootipotent / Tautopotent in Whisper; the respelling came back as "Totipotent" |
| Nanog, Wilmut, Gearhart, Thomson, Yamanaka, Takahashi | normal spelling | passed the check |

How it was checked: every one of the 225 clips was transcribed with a local Whisper model (faster-whisper `small.en`) and compared to the intended text. This detects clear misreadings, not subtle accent or prosody issues. I could not listen to the audio myself; please listen to the video once and tell me any word you hear wrong.
