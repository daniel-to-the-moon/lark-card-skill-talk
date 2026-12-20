import { readFileSync } from "node:fs";

function commandHint(command) {
  if (command.includes("validate_card.ts")) return "run-card-validator";
  if (command.includes("create-theme-card/SKILL.md")) return "read-installed-skill-entry";
  if (command.includes("/references/")) return "read-routed-skill-reference";
  if (command.includes("card-preview")) return "run-card-preview";
  if (command.includes("pwd && ls")) return "inspect-isolated-run-directory";
  if (command.includes("card.json")) return "inspect-or-write-card-artifact";
  return "other-command";
}

const [file] = process.argv.slice(2);
if (!file) throw new Error("usage: node summarize-trace.mjs <trace.jsonl>");
const events = readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
const summary = events.map((event) => {
  const item = event.item;
  const result = { event: event.type };
  if (item?.type) result.item_type = item.type;
  if (item?.command) result.command = commandHint(item.command);
  if (item?.status) result.status = item.status;
  if (Number.isInteger(item?.exit_code)) result.exit_code = item.exit_code;
  if (event.usage) result.usage = event.usage;
  if (event.type === "turn.failed") result.status = "turn-failed";
  return result;
});
console.log(JSON.stringify({ schema: "redacted-codex-trace-summary-v1", event_count: summary.length, events: summary }, null, 2));
