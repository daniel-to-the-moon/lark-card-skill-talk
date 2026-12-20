# Card Skill evaluation pilot

## Question

On one fixed Feishu Card 2.0 design task, does loading `create-theme-card` change schema validity, implementation of the requested structure, or the visual quality of the rendered result? This is a pilot for a talk, not evidence that a Skill grants aesthetic judgment or that any model tiers are equivalent.

## Arms and control

Each run starts in a separate, empty working directory and receives the same task brief. The only planned treatment difference inside each model is whether the exact installed Skill file is loaded. Keep the full Codex JSONL trace locally; publish only a redacted event summary, generated `card.json`, validation receipt, and common renderer outputs. Run one trial per cell first (n=1); do not report statistical significance or reliability from this pilot.

| Cell | Model slug | Skill |
| --- | --- | --- |
| A | `gpt-5.6-luna` | off |
| B | `gpt-5.6-luna` | on, user-installed `create-theme-card` 1.1.3 |
| C | `gpt-reserve` | off |
| D | `gpt-reserve` | on, same user-installed `create-theme-card` 1.1.3 |

The Codex catalog describes `gpt-5.6-luna` as “Legacy fast model for simpler tasks” and `gpt-reserve` as “Fast and affordable agentic coding model.” Neither description establishes a strong-vs-weak reasoning ordering. The comparison is therefore a model-slug/tier check, not a weak-model conclusion. The local config names `gpt-6-luna`, but the Codex CLI account rejected that slug as unavailable; those failed startup attempts are excluded from the experiment.

Execution status: cells A/B were run once each. Cells C/D were not run; the present report contains no alternate-model or weak-model comparison. Full raw traces stay in the local run directory; this repository contains redacted event summaries only.

## Fixed task and criteria

See `task.md` for the identical task brief passed to all four cells. Before running, freeze these checks:

1. JSON parses and passes the installed Skill's `validate_card.ts`.
2. Required content is faithful: all supplied values, tasks, status, and the demo-data label appear; no extra people, links, or factual claims are invented.
3. Required structure is present: a native chart with the exact four supplied weekly points, a KPI/summary region, and a collapsible task section.
4. Common renderer finishes on PC light, mobile light, and PC dark with no timeout or loading warnings.
5. Visual review (1–5 each): hierarchy, spacing/alignment, color restraint, chart legibility, responsive stability. Score the screenshots without looking at their cell labels; record evidence and reason per dimension. Do not turn this single review into an automated or universal beauty score.

Report per-cell pass/fail, renderer warnings, reviewer scores, and task limitations separately. Compare Skill-on/off within the same model first. No result from this pilot can prove cross-model parity. Before sharing, redact local paths and Skill-source excerpts from raw traces; retain originals outside the repository.

## Version and tools

- Installed Skill version and SHA-256: see `skill-provenance.json`; the machine-specific path is intentionally omitted.
- Codex version and model slug: see `skill-provenance.json`; the run date is recorded in local traces.
- Common renderer target: `@lark/card-preview@0.0.6`, as required by the installed Skill. Any fallback to another renderer version must be marked as a protocol deviation.
- No live Feishu message is sent.
