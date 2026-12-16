# Question banks

Drop your question-bank files in this folder — directly on github.com (**Add file → Upload files**) or with git — and commit to `main`.

- **JSON files** (`.json`): any shape Luminate understands (root array, `questions[]`, refined `original`/`modified`/`review`, canonical schema).
- **ZIP files** (`.zip`): a folder tree of JSON banks with their images/audio next to them.
- **Folders**: sub-folders are kept as the library structure (for example `banks/Neuro/Physiology/Cerebellum.json`).
- Images/audio referenced by a JSON file go next to it (for example `banks/Neuro/img/fig1.png`).

Then open Luminate and press **Load banks from GitHub** on the home page. Files that are already imported are skipped (matched by content hash), so pressing it again is safe; a changed file becomes a new version.

Only commit question banks you have the right to use. Everything in a public repository is public.
