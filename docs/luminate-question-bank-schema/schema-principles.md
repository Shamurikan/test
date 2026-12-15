# Canonical question schema principles

- Stable question ID is unique within a bank; occurrence IDs are separate when the same question appears in several historical sources.
- A question may be a single item, part of a shared case, or part of a grouped stimulus.
- `content` is an ordered array of blocks: paragraph, heading, table, image, audio, list, quote, or unknown-preserved block.
- `response.type` is one of single_choice, multiple_select, true_false, short_text, essay, cloze, matching, ordering, or unsupported.
- `answer` is typed and separate from `explanation`; rationale for distractors can be represented per choice.
- `review.status` is technical/source status, not grading. `ready_for_quiz` is explicit and false by default if answer/stimulus is ambiguous.
- Assets use stable relative paths or embedded data URLs; never assume network access.
- `schema_version` and bank `version` are mandatory for new exports.