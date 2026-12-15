# Luminate Skill Installation Guide

## Claude.ai — one master Skill upload

1. Enable Code execution and file creation.
2. In the Skills/Plugins area choose Upload a skill.
3. Upload the single `Luminate_Complete_Claude_Suite.zip` archive.
4. Enable `Luminate Complete Suite`.
5. Create a Project named Luminate, connect the actual repository, and paste the prompt from `ONE_PROMPT_TO_START.md`.

This installs one master Skill containing all 38 complete specialist modules as supporting references and a routing map. The Claude.ai upload interface registers one Skill per uploaded skill folder. It does not create 38 independent entries from nested module folders. The package includes the 38 individual ZIPs if separately listed Skills are wanted later.

## Claude Code — install all 38 independent filesystem Skills at once

Run from the extracted package:

```bash
python scripts/install_claude_code.py --project /path/to/Luminate
```

The installer merges the specialist modules into `.claude/skills/`, adds agents and commands, and copies the project instructions and references. Existing files are preserved unless `--force` is specified.

## Replit / other environments

Use the master Skill through Claude and attach the repository. Do not assume Replit's integrated assistant discovers Claude Code-specific Skills, agents, or commands. Use relevant module files as context where required.

## First task

Use `ONE_PROMPT_TO_START.md`. Claude must still inspect and be given access to the actual repository; uploading a Skill does not automatically build or deploy the website.
