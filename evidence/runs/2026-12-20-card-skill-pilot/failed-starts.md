# Excluded startup attempts

Two attempts used the local configured slug `gpt-6-luna` before model access was checked against the Codex CLI catalog. Codex returned `model_not_found` / “not supported when using Codex with a ChatGPT account.” Both failed before a model turn or `card.json` was produced, so neither is an evaluation sample.

The experiment now uses only the two slugs shown in the CLI's available catalog and records their catalog descriptions without labeling either one “strong” or “weak.”
