import { readFileSync } from "node:fs";

const expectedRows = [
  { week: "Week 1", completion: 31 },
  { week: "Week 2", completion: 45 },
  { week: "Week 3", completion: 56 },
  { week: "Week 4", completion: 68 },
];

function inspect(file) {
  const card = JSON.parse(readFileSync(file, "utf8"));
  const text = [];
  const tags = [];
  const charts = [];
  function walk(value) {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    if (typeof value.tag === "string") tags.push(value.tag);
    if (typeof value.content === "string") text.push(value.content);
    if (value.tag === "chart") charts.push(value.chart_spec?.data?.values);
    Object.values(value).forEach(walk);
  }
  walk(card);
  const corpus = `${text.join("\n")}\n${JSON.stringify(card)}`;
  const checks = {
    demo_data_labeled: /示例数据|演示数据/.test(corpus),
    completion_68_percent: corpus.includes("68%"),
    lessons_17_of_25: /17\s*(\/|of)\s*25/.test(corpus),
    notes_12: corpus.includes("12"),
    questions_4: corpus.includes("4"),
    task_notes_text: corpus.includes("整理本周课堂笔记"),
    task_questions_text: corpus.includes("重做 4 道错题"),
    task_durations: corpus.includes("15 分钟") && corpus.includes("20 分钟"),
    exact_four_point_chart: charts.some((rows) => JSON.stringify(rows) === JSON.stringify(expectedRows)),
    has_collapsible_panel: tags.includes("collapsible_panel"),
    has_summary: typeof card.config?.summary?.content === "string" && card.config.summary.content.length > 0,
  };
  return { file, checks, pass_count: Object.values(checks).filter(Boolean).length, check_count: Object.keys(checks).length };
}

const results = process.argv.slice(2).map(inspect);
console.log(JSON.stringify({ schema: "card-skill-pilot-content-check-v1", results }, null, 2));
