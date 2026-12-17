# Question banks

Put question banks in this folder — on github.com (**Add file → Upload files**) or with git — and commit to `main`. Then open Luminate and press **Load banks from GitHub** on the home page.

## Layout: one folder per bank (the `.qbank` bundle)

```
banks/
  index.json                      optional list of bundles
  Anatomy/                        subject folder → the library group
    Anatomy_L01_Oral_cavity/      one bundle = one bank
      manifest.json               title, counts, entry file
      questions.json              all questions and their content
      assets/                     figures (.svg/.png/.jpg), audio, tables (.json {columns, rows})
```

Each question lists the assets it uses (`stimulus_asset_ids`); `questions.json` maps each id to a file under `assets/`. `manifest.json`, `index.json` and the files under `assets/` are not banks and are never counted as questions.

A whole subject (or everything) can also be packed as one **`.qbank`** file — a ZIP with the layout above — and dropped on the home page or placed in this folder.

## Other accepted shapes

- **`.json`**: any shape Luminate understands (root array, `questions[]`, refined `original`/`modified`/`review`, canonical schema).
- **`.zip`**: a folder tree of JSON banks with their images/audio next to them.
- Images/audio referenced by a JSON file go next to it (for example `Neuro/img/fig1.png`).

Files that are already imported are skipped (matched by content hash), so pressing the button again is safe; a changed file becomes a new version.

Only commit question banks you have the right to use. Everything in a public repository is public.
