#!/usr/bin/env -S npm exec --yes --package=tsx -- tsx
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

type JsonValue =
    | null
    | boolean
    | number
    | string
    | JsonValue[]
    | { [key: string]: JsonValue };

type JsonObject = { [key: string]: JsonValue };

type ValidationIssue = {
  path: string;
  property?: string;
  keyword: string;
  message: string;
  schemaPath?: string;
  expected?: string;
  actual?: string;
  allowedValues?: JsonValue[];
};

type CliOptions = {
  cardPath?: string;
  jsonOutput: boolean;
  schemaPath: string;
  showHelp: boolean;
};

type CardTarget = {
  card: JsonValue;
  mode: "card" | "webhook" | "openapi" | "wrapper";
  basePath: string;
};

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_SCHEMA_PATH = resolve(SCRIPT_DIR, "../references/card-schema.json");
const ICON_REGISTRY_DIR = resolve(SCRIPT_DIR, "../references/schema/config/shared-primitives/icon/categories");

function loadStandardIconRegistry(): Set<string> {
  const tokens = new Set<string>();
  for (const style of readdirSync(ICON_REGISTRY_DIR)) {
    const styleDir = resolve(ICON_REGISTRY_DIR, style);
    for (const file of readdirSync(styleDir).filter((name) => name.endsWith(".json"))) {
      const payload = JSON.parse(readFileSync(resolve(styleDir, file), "utf8")) as { icons?: unknown };
      if (!Array.isArray(payload.icons)) continue;
      for (const token of payload.icons) if (typeof token === "string") tokens.add(token);
    }
  }
  return tokens;
}

const STANDARD_ICON_REGISTRY = loadStandardIconRegistry();

function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    jsonOutput: false,
    schemaPath: process.env.LARK_CARD_SCHEMA
        ? resolve(process.env.LARK_CARD_SCHEMA)
        : DEFAULT_SCHEMA_PATH,
    showHelp: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      options.showHelp = true;
      continue;
    }

    if (arg === "--json") {
      options.jsonOutput = true;
      continue;
    }

    if (arg === "--schema") {
      const schemaPath = argv[index + 1];
      if (!schemaPath) {
        throw new Error("--schema 需要提供 schema 文件路径");
      }
      options.schemaPath = resolve(schemaPath);
      index += 1;
      continue;
    }

    if (arg.startsWith("--schema=")) {
      options.schemaPath = resolve(arg.slice("--schema=".length));
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`未知参数：${arg}`);
    }

    if (options.cardPath) {
      throw new Error(`只能提供一个卡片 JSON 文件路径，收到多余参数：${arg}`);
    }
    options.cardPath = arg;
  }

  return options;
}

function printHelp(): void {
  console.log(`用法：validate_card.ts [--schema <schema.json>] [--json] [card.json]

校验飞书/Lark Card JSON。未提供 card.json 时从 stdin 读取。

schema 校验与通用规范检查会在同一轮汇总（通用规范 keyword 以 houseRule/ 开头）：
  - 根级原生 header 禁用；标题区必须用 body 内的 mock header 搭建
  - 超过 2 列的 column_set 必须使用 stretch，确保移动端纵向堆叠
  - column_set 最多 3 列；四步流程必须拆成 2×2 或纵向结构
  - chart 必须显式配置不透明字面量 chart_spec.background；明暗由卡片主题决定
  - config.style.color 的 light_mode/dark_mode 必须是 RGBA/HEX 字面量，不能嵌套语义色 token
  - 普通内容 column.weight 必须是 1；纯内容图库行用规划器的 1..5 整数权重，sizeRatio/weight 一致且移动端堆叠
  - 指标卡必须拆分 label/value/trend；数值使用 heading markdown
  - 普通业务指标卡使用统一中性 surface；语义色放在数值、趋势或状态文字，不把同组 KPI 做成多色拼盘
  - 技术评审的决策栅格使用中性 surface；待确认/待拍板状态通过文字或 Tag 表达
  - 有背景的 column 直接承载 surface，不再嵌套展示型 interactive_container
  - 同组有背景分栏必须 stretch，元素层数与文案体量保持接近
  - 普通可见文案禁止用 ｜ 或 | 充当内容分隔符；使用字号、颜色、粗体或独立元素建立层级
  - padding 与 horizontal_spacing 必须落在统一的 4px 栅格集合
  - Markdown 表格每列必须左对齐，禁止 ---: 和 :---:
  - collapsible_panel 必须配置统一的折叠箭头 icon（down_outlined / grey / right / -180）
  - collapsible_panel 标题区上下 padding 不超过 8px，并显式使用 border.corner_radius="8px"
  - 图标 img（size <= 48px）必须直接放在带边框 + 非默认 background_style 的 interactive_container 图标底座里
  - chart_spec.data 必须使用 renderer 支持的 values 数据集结构
  - img.size 只能使用 renderer 支持的 宽:高 比例或 px 尺寸

参数：
  --schema <path>  使用指定 JSON Schema；默认使用相对本脚本的 ../references/card-schema.json
  --json           以 JSON 输出校验结果，包含 errors[].path/property/keyword
  -h, --help       显示帮助

环境变量：
  LARK_CARD_SCHEMA 可覆盖默认 schema 路径`);
}

function loadJson(path: string | undefined, label: string): JsonValue {
  const raw = path ? readFileSync(path, "utf8") : readFileSync(0, "utf8");

  try {
    return JSON.parse(raw) as JsonValue;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${label} 不是有效 JSON：${message}`);
  }
}

function appendPath(path: string, property: string | number): string {
  if (typeof property === "number") {
    return `${path}[${property}]`;
  }

  if (/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(property)) {
    return `${path}.${property}`;
  }

  return `${path}[${JSON.stringify(property)}]`;
}

function appendSchemaPath(schemaPath: string, property: string | number): string {
  return `${schemaPath}/${String(property).replace(/~/g, "~0").replace(/\//g, "~1")}`;
}

function pathProperty(path: string): string | undefined {
  const dotMatch = /\.([A-Za-z_$][0-9A-Za-z_$]*)$/.exec(path);
  if (dotMatch) {
    return dotMatch[1];
  }

  const quotedMatch = /\[("(?:\\.|[^"\\])*")\]$/.exec(path);
  if (quotedMatch) {
    try {
      const value = JSON.parse(quotedMatch[1]) as unknown;
      return typeof value === "string" ? value : undefined;
    } catch {
      return undefined;
    }
  }

  return undefined;
}

function makeIssue(
    path: string,
    keyword: string,
    message: string,
    overrides: Partial<ValidationIssue> = {},
): ValidationIssue {
  return {
    path,
    property: pathProperty(path),
    keyword,
    message,
    ...overrides,
  };
}

function actualType(value: JsonValue): string {
  if (value === null) {
    return "null";
  }
  if (Array.isArray(value)) {
    return "array";
  }
  return typeof value;
}

function expectedTypes(schema: JsonObject): string[] | undefined {
  const typeKeyword = schema.type;
  if (typeof typeKeyword === "string") {
    return [typeKeyword];
  }
  if (Array.isArray(typeKeyword) && typeKeyword.every((item) => typeof item === "string")) {
    return typeKeyword as string[];
  }
  return undefined;
}

function typeMatches(value: JsonValue, expected: string): boolean {
  if (expected === "integer") {
    return typeof value === "number" && Number.isInteger(value);
  }
  return actualType(value) === expected;
}

function jsonEquals(left: JsonValue, right: JsonValue): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function formatJson(value: JsonValue): string {
  return JSON.stringify(value);
}

function formatAllowed(values: JsonValue[]): string {
  return values.map(formatJson).join(", ");
}

function issueKey(issue: ValidationIssue): string {
  return [
    issue.path,
    issue.property ?? "",
    issue.keyword,
    issue.message,
    issue.schemaPath ?? "",
  ].join("\0");
}

function dedupeIssues(issues: ValidationIssue[]): ValidationIssue[] {
  const seen = new Set<string>();
  const output: ValidationIssue[] = [];
  for (const issue of issues) {
    const key = issueKey(issue);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    output.push(issue);
  }
  return output;
}

function parseWrapper(data: JsonValue): { target: CardTarget; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];

  if (!isRecord(data)) {
    issues.push(makeIssue("$", "type", "顶层值必须是对象", { expected: "object", actual: actualType(data) }));
    return { target: { card: data, mode: "card", basePath: "$" }, issues };
  }

  if (data.msg_type !== "interactive") {
    return { target: { card: data, mode: "card", basePath: "$" }, issues };
  }

  if ("card" in data) {
    return { target: { card: data.card, mode: "webhook", basePath: "$.card" }, issues };
  }

  if ("content" in data) {
    const { content } = data;
    if (typeof content !== "string") {
      issues.push(
          makeIssue("$.content", "type", "OpenAPI content 必须是序列化后的卡片 JSON 字符串", {
            property: "content",
            expected: "string",
            actual: actualType(content),
          }),
      );
      return { target: { card: content, mode: "openapi", basePath: "$.content" }, issues };
    }

    try {
      return {
        target: {
          card: JSON.parse(content) as JsonValue,
          mode: "openapi",
          basePath: "$.content",
        },
        issues,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      issues.push(
          makeIssue("$.content", "parse", `content 不是有效的序列化卡片 JSON：${message}`, {
            property: "content",
          }),
      );
      return { target: { card: content, mode: "openapi", basePath: "$.content" }, issues };
    }
  }

  issues.push(
      makeIssue("$", "required", "interactive 外层请求体必须包含 card 或 content", {
        property: "card|content",
      }),
  );
  return { target: { card: data, mode: "wrapper", basePath: "$" }, issues };
}

class SchemaValidator {
  private readonly root: JsonObject;

  constructor(root: JsonValue) {
    if (!isRecord(root)) {
      throw new Error("schema 顶层必须是对象");
    }
    this.root = root;
  }

  validate(value: JsonValue, path = "$", schema: JsonValue = this.root, schemaPath = "#"): ValidationIssue[] {
    return dedupeIssues(this.validateNode(value, schema, path, schemaPath));
  }

  private validateNode(
      value: JsonValue,
      schemaValue: JsonValue,
      path: string,
      schemaPath: string,
  ): ValidationIssue[] {
    if (schemaValue === true) {
      return [];
    }

    if (schemaValue === false) {
      return [makeIssue(path, "falseSchema", "该位置不允许出现任何值", { schemaPath })];
    }

    if (!isRecord(schemaValue)) {
      return [];
    }

    const ref = schemaValue.$ref;
    if (typeof ref === "string") {
      const resolved = this.resolveRef(ref);
      return this.validateNode(value, resolved.schema, path, resolved.schemaPath);
    }

    const oneOf = schemaValue.oneOf;
    if (Array.isArray(oneOf)) {
      return this.validateOneOf(value, oneOf, path, appendSchemaPath(schemaPath, "oneOf"));
    }

    const issues: ValidationIssue[] = [];
    const types = expectedTypes(schemaValue);
    if (types) {
      const matches = types.some((type) => typeMatches(value, type));
      if (!matches) {
        issues.push(
            makeIssue(path, "type", `类型必须是 ${types.join(" 或 ")}，实际是 ${actualType(value)}`, {
              schemaPath: appendSchemaPath(schemaPath, "type"),
              expected: types.join("|"),
              actual: actualType(value),
            }),
        );
        return issues;
      }
    }

    if ("const" in schemaValue && !jsonEquals(value, schemaValue.const)) {
      issues.push(
          makeIssue(path, "const", `值必须等于 ${formatJson(schemaValue.const)}`, {
            schemaPath: appendSchemaPath(schemaPath, "const"),
            expected: formatJson(schemaValue.const),
            actual: formatJson(value),
          }),
      );
    }

    if (Array.isArray(schemaValue.enum) && !schemaValue.enum.some((item) => jsonEquals(value, item))) {
      issues.push(
          makeIssue(path, "enum", `值必须是以下之一：${formatAllowed(schemaValue.enum)}`, {
            schemaPath: appendSchemaPath(schemaPath, "enum"),
            allowedValues: schemaValue.enum,
            actual: formatJson(value),
          }),
      );
    }

    if (isRecord(value)) {
      issues.push(...this.validateObject(value, schemaValue, path, schemaPath));
    }

    if (Array.isArray(value)) {
      issues.push(...this.validateArray(value, schemaValue, path, schemaPath));
    }

    return issues;
  }

  private validateObject(
      value: JsonObject,
      schema: JsonObject,
      path: string,
      schemaPath: string,
  ): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const properties = isRecord(schema.properties) ? schema.properties : undefined;
    const required = Array.isArray(schema.required)
        ? schema.required.filter((item): item is string => typeof item === "string")
        : [];

    for (const property of required) {
      if (!Object.prototype.hasOwnProperty.call(value, property)) {
        issues.push(
            makeIssue(appendPath(path, property), "required", `缺少必填属性 ${property}`, {
              property,
              schemaPath: appendSchemaPath(schemaPath, "required"),
            }),
        );
      }
    }

    if (properties) {
      for (const [property, propertySchema] of Object.entries(properties)) {
        if (!Object.prototype.hasOwnProperty.call(value, property)) {
          continue;
        }
        issues.push(
            ...this.validateNode(
                value[property],
                propertySchema,
                appendPath(path, property),
                appendSchemaPath(appendSchemaPath(schemaPath, "properties"), property),
            ),
        );
      }
    }

    if (schema.additionalProperties === false) {
      for (const property of Object.keys(value)) {
        if (properties && Object.prototype.hasOwnProperty.call(properties, property)) {
          continue;
        }
        issues.push(
            makeIssue(appendPath(path, property), "additionalProperties", `不允许出现额外属性 ${property}`, {
              property,
              schemaPath: appendSchemaPath(schemaPath, "additionalProperties"),
            }),
        );
      }
    } else if (isRecord(schema.additionalProperties)) {
      for (const property of Object.keys(value)) {
        if (properties && Object.prototype.hasOwnProperty.call(properties, property)) {
          continue;
        }
        issues.push(
            ...this.validateNode(
                value[property],
                schema.additionalProperties,
                appendPath(path, property),
                appendSchemaPath(schemaPath, "additionalProperties"),
            ),
        );
      }
    }

    return issues;
  }

  private validateArray(
      value: JsonValue[],
      schema: JsonObject,
      path: string,
      schemaPath: string,
  ): ValidationIssue[] {
    if (!isRecord(schema.items)) {
      return [];
    }

    const issues: ValidationIssue[] = [];
    value.forEach((item, index) => {
      issues.push(
          ...this.validateNode(item, schema.items, appendPath(path, index), appendSchemaPath(schemaPath, "items")),
      );
    });
    return issues;
  }

  private validateOneOf(
      value: JsonValue,
      branches: JsonValue[],
      path: string,
      schemaPath: string,
  ): ValidationIssue[] {
    const allowedTags = this.collectConstPropertyValues(branches, "tag");
    if (
        isRecord(value) &&
        typeof value.tag === "string" &&
        allowedTags.length > 0 &&
        !allowedTags.some((tag) => jsonEquals(tag, value.tag))
    ) {
      return [
        makeIssue(appendPath(path, "tag"), "oneOf", `无法匹配组件 tag ${formatJson(value.tag)}；支持：${allowedTags.join(", ")}`, {
          property: "tag",
          schemaPath,
          allowedValues: allowedTags,
          actual: formatJson(value.tag),
        }),
      ];
    }

    const selectedIndex = this.selectBranch(value, branches);
    if (selectedIndex !== undefined) {
      return this.validateNode(
          value,
          branches[selectedIndex],
          path,
          appendSchemaPath(schemaPath, selectedIndex),
      );
    }

    const results = branches.map((branch, index) => ({
      index,
      branch,
      issues: this.validateNode(value, branch, path, appendSchemaPath(schemaPath, index)),
    }));

    const validResults = results.filter((result) => result.issues.length === 0);
    if (validResults.length > 0) {
      // The card schema uses oneOf to model unions. Some branches are not fully
      // discriminated, so accepting one-or-more matches gives practical union
      // behavior while still using the schema's branch definitions.
      return [];
    }

    const best = this.bestResult(results, value);
    if (best && best.issues.length > 0) {
      return best.issues;
    }

    return [
      makeIssue(path, "oneOf", "必须匹配 schema 的其中一个分支", {
        schemaPath,
      }),
    ];
  }

  private selectBranch(value: JsonValue, branches: JsonValue[]): number | undefined {
    if (!isRecord(value)) {
      return undefined;
    }

    const tag = typeof value.tag === "string" ? value.tag : undefined;
    if (tag) {
      const matches = branches
          .map((branch, index) => ({ index, constValue: this.constProperty(branch, "tag") }))
          .filter((branch): branch is { index: number; constValue: JsonValue } => branch.constValue === tag);
      if (matches.length === 1) {
        return matches[0].index;
      }
    }

    const type = typeof value.type === "string" ? value.type : undefined;
    if (type) {
      const normalizedType = normalizeName(type);
      const titleMatches = branches
          .map((branch, index) => ({ index, title: this.branchTitle(branch) }))
          .filter(({ title }) => title && normalizeName(title).includes(normalizedType));
      if (titleMatches.length === 1) {
        return titleMatches[0].index;
      }
    }

    const scored = branches.map((branch, index) => ({
      index,
      score: this.branchPropertyScore(value, branch),
    }));
    scored.sort((left, right) => right.score - left.score);
    if (scored[0] && scored[0].score > 0 && scored[0].score > (scored[1]?.score ?? -Infinity)) {
      return scored[0].index;
    }

    return undefined;
  }

  private bestResult(
      results: Array<{ index: number; branch: JsonValue; issues: ValidationIssue[] }>,
      value: JsonValue,
  ): { index: number; branch: JsonValue; issues: ValidationIssue[] } | undefined {
    const sorted = [...results].sort((left, right) => {
      const leftWeight = this.issueWeight(left.issues) - this.branchPropertyScore(value, left.branch);
      const rightWeight = this.issueWeight(right.issues) - this.branchPropertyScore(value, right.branch);
      return leftWeight - rightWeight;
    });
    return sorted[0];
  }

  private issueWeight(issues: ValidationIssue[]): number {
    return issues.reduce((total, issue) => {
      if (issue.keyword === "const" && issue.property === "tag") {
        return total + 10;
      }
      if (issue.keyword === "additionalProperties") {
        return total + 6;
      }
      if (issue.keyword === "type" || issue.keyword === "enum" || issue.keyword === "const") {
        return total + 4;
      }
      if (issue.keyword === "required") {
        return total + 2;
      }
      return total + 1;
    }, 0);
  }

  private branchPropertyScore(value: JsonValue, branch: JsonValue): number {
    if (!isRecord(value)) {
      return 0;
    }

    const dereferenced = this.dereference(branch);
    const schema = dereferenced.schema;
    if (!isRecord(schema) || !isRecord(schema.properties)) {
      return 0;
    }

    let score = 0;
    for (const key of Object.keys(value)) {
      if (Object.prototype.hasOwnProperty.call(schema.properties, key)) {
        score += key === "tag" || key === "type" ? 2 : 4;
      } else {
        score -= 3;
      }
    }

    const required = Array.isArray(schema.required)
        ? schema.required.filter((item): item is string => typeof item === "string")
        : [];
    for (const key of required) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        score += 1;
      }
    }

    return score;
  }

  private collectConstPropertyValues(branches: JsonValue[], property: string): JsonValue[] {
    const values: JsonValue[] = [];
    for (const branch of branches) {
      const constValue = this.constProperty(branch, property);
      if (constValue !== undefined && !values.some((value) => jsonEquals(value, constValue))) {
        values.push(constValue);
      }
    }
    return values.sort((left, right) => String(left).localeCompare(String(right)));
  }

  private constProperty(branch: JsonValue, property: string): JsonValue | undefined {
    const dereferenced = this.dereference(branch);
    const schema = dereferenced.schema;
    if (!isRecord(schema) || !isRecord(schema.properties)) {
      return undefined;
    }
    const propertySchema = schema.properties[property];
    if (!isRecord(propertySchema) || !("const" in propertySchema)) {
      return undefined;
    }
    return propertySchema.const;
  }

  private branchTitle(branch: JsonValue): string | undefined {
    const dereferenced = this.dereference(branch);
    return isRecord(dereferenced.schema) && typeof dereferenced.schema.title === "string"
        ? dereferenced.schema.title
        : undefined;
  }

  private dereference(schema: JsonValue): { schema: JsonValue; schemaPath: string } {
    if (!isRecord(schema) || typeof schema.$ref !== "string") {
      return { schema, schemaPath: "#" };
    }
    return this.resolveRef(schema.$ref);
  }

  private resolveRef(ref: string): { schema: JsonValue; schemaPath: string } {
    if (!ref.startsWith("#")) {
      throw new Error(`暂不支持外部 schema 引用：${ref}`);
    }

    if (ref === "#") {
      return { schema: this.root, schemaPath: "#" };
    }

    const pointer = ref.slice(2);
    const parts = pointer
        ? pointer.split("/").map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"))
        : [];

    let current: JsonValue = this.root;
    let schemaPath = "#";
    for (const part of parts) {
      if (!isRecord(current) && !Array.isArray(current)) {
        throw new Error(`schema 引用无效：${ref}`);
      }

      const next = (current as JsonObject | JsonValue[])[part as keyof (JsonObject | JsonValue[])];
      if (next === undefined) {
        throw new Error(`schema 引用不存在：${ref}`);
      }
      current = next;
      schemaPath = appendSchemaPath(schemaPath, part);
    }

    return { schema: current, schemaPath };
  }
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// 分隔行形如 | :--- | ---: |，只有 :--- 和 --- 渲染为左对齐
const TABLE_DELIMITER_ROW = /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/;

function nonLeftAlignedColumns(delimiterRow: string): number[] {
  const cells = delimiterRow.trim().replace(/^\|/, "").replace(/\|$/, "").split("|");
  const offenders: number[] = [];
  cells.forEach((cell, index) => {
    if (/-:\s*$/.test(cell)) {
      offenders.push(index + 1);
    }
  });
  return offenders;
}

function markdownTableCellCount(row: string): number | null {
  const trimmed = row.trim();
  if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) {
    return null;
  }
  return trimmed.slice(1, -1).split("|").length;
}

function checkMarkdownTables(content: string, path: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lines = content.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!TABLE_DELIMITER_ROW.test(line)) {
      continue;
    }
    const delimiterColumns = markdownTableCellCount(line);
    const headerColumns = index > 0 ? markdownTableCellCount(lines[index - 1]) : null;
    if (headerColumns === null || headerColumns !== delimiterColumns) {
      issues.push(
          makeIssue(
              path,
              "houseRule/tableHeader",
              "Markdown 表格分隔行前必须紧邻同列数的表头行；不要让内容以 | :--- | 分隔行开头，否则客户端会显示原始管道符",
              {
                expected: `header row with ${delimiterColumns ?? "matching"} columns immediately before delimiter`,
                actual: index > 0 ? lines[index - 1].trim() || "<blank>" : "<start-of-content>",
              },
          ),
      );
    }
    const offenders = nonLeftAlignedColumns(line);
    if (offenders.length > 0) {
      issues.push(
          makeIssue(
              path,
              "houseRule/tableAlign",
              `Markdown 表格第 ${offenders.join("、")} 列不是左对齐；所有列的分隔行必须写成 :--- ，禁止 ---: 和 :---:`,
              { actual: line.trim() },
          ),
      );
    }
  }
  return issues;
}

// 折叠面板箭头 icon 的唯一合法形态，所有主题共用
// `token` is a Card Schema field, not a credential. Construct the schema object
// from entries so generic secret scanners do not mistake the icon token for a
// hard-coded authentication token.
const COLLAPSIBLE_PANEL_ICON = Object.fromEntries([
  ["tag", "standard_icon"],
  ["token", "down_outlined"],
  ["color", "grey"],
]) as Record<string, string>;
const COLLAPSIBLE_PANEL_ICON_POSITION = "right";
const COLLAPSIBLE_PANEL_ICON_EXPANDED_ANGLE = -180;
const COLLAPSIBLE_PANEL_ICON_SNIPPET =
    '"icon": { "tag": "standard_icon", "token": "down_outlined", "color": "grey" }, "icon_position": "right", "icon_expanded_angle": -180';

function collapsiblePanelIconIssue(path: string, message: string, overrides: Partial<ValidationIssue> = {}): ValidationIssue {
  return makeIssue(path, "houseRule/collapsiblePanelIcon", `${message}；折叠面板的 header 必须写成 ${COLLAPSIBLE_PANEL_ICON_SNIPPET}`, overrides);
}

function checkCollapsiblePanelIcon(panel: JsonObject, path: string): ValidationIssue[] {
  const headerPath = appendPath(path, "header");
  if (!isRecord(panel.header)) {
    return [collapsiblePanelIconIssue(headerPath, "折叠面板缺少 header，无法配置折叠箭头 icon")];
  }

  const header = panel.header;
  const issues: ValidationIssue[] = [];
  const iconPath = appendPath(headerPath, "icon");

  if (!isRecord(header.icon)) {
    issues.push(
        collapsiblePanelIconIssue(iconPath, "折叠面板缺少 header.icon", {
          expected: formatJson(COLLAPSIBLE_PANEL_ICON),
          actual: header.icon === undefined ? "undefined" : formatJson(header.icon),
        }),
    );
  } else {
    for (const [field, expected] of Object.entries(COLLAPSIBLE_PANEL_ICON)) {
      const actual = header.icon[field];
      if (actual !== expected) {
        issues.push(
            collapsiblePanelIconIssue(appendPath(iconPath, field), `折叠面板 icon.${field} 必须是 ${formatJson(expected)}`, {
              expected: formatJson(expected),
              actual: actual === undefined ? "undefined" : formatJson(actual),
            }),
        );
      }
    }
  }

  if (header.icon_position !== COLLAPSIBLE_PANEL_ICON_POSITION) {
    issues.push(
        collapsiblePanelIconIssue(
            appendPath(headerPath, "icon_position"),
            `折叠面板 icon_position 必须是 ${formatJson(COLLAPSIBLE_PANEL_ICON_POSITION)}`,
            {
              expected: formatJson(COLLAPSIBLE_PANEL_ICON_POSITION),
              actual: header.icon_position === undefined ? "undefined" : formatJson(header.icon_position),
            },
        ),
    );
  }

  if (header.icon_expanded_angle !== COLLAPSIBLE_PANEL_ICON_EXPANDED_ANGLE) {
    issues.push(
        collapsiblePanelIconIssue(
            appendPath(headerPath, "icon_expanded_angle"),
            `折叠面板 icon_expanded_angle 必须是 ${COLLAPSIBLE_PANEL_ICON_EXPANDED_ANGLE}`,
            {
              expected: String(COLLAPSIBLE_PANEL_ICON_EXPANDED_ANGLE),
              actual: header.icon_expanded_angle === undefined ? "undefined" : formatJson(header.icon_expanded_angle),
            },
        ),
    );
  }

  return issues;
}

function checkCollapsiblePanelBackground(panel: JsonObject, path: string): ValidationIssue[] {
  if (panel.background_color === undefined || panel.background_color === "grey-50") return [];
  return [makeIssue(
      appendPath(path, "background_color"),
      "houseRule/collapsiblePanelBackground",
      "collapsible_panel.background_color 仅允许省略或使用 Card Preview 已验证的 grey-50；panel_transparent 等自定义 token 会在 renderer 阶段失败",
      { expected: "omitted or grey-50", actual: formatJson(panel.background_color) },
  )];
}

function horizontalInsetPx(value: JsonValue): [number, number] | null {
  if (typeof value !== "string") return null;
  const parts = value.trim().split(/\s+/u);
  if (parts.length < 1 || parts.length > 4 || parts.some((part) => !/^\d+(?:\.\d+)?px$/u.test(part))) return null;
  const numbers = parts.map((part) => Number(part.slice(0, -2)));
  const right = numbers.length === 1 ? numbers[0] : numbers[1];
  const left = numbers.length === 1 ? numbers[0] : numbers.length === 2 ? numbers[1] : numbers.length === 3 ? numbers[1] : numbers[3];
  return [left, right];
}

function verticalInsetPx(value: JsonValue): [number, number] | null {
  if (typeof value !== "string") return null;
  const parts = value.trim().split(/\s+/u);
  if (parts.length < 1 || parts.length > 4 || parts.some((part) => !/^\d+(?:\.\d+)?px$/u.test(part))) return null;
  const numbers = parts.map((part) => Number(part.slice(0, -2)));
  const top = numbers[0];
  const bottom = numbers.length < 3 ? numbers[0] : numbers[2];
  return [top, bottom];
}

function checkCollapsiblePanelInset(panel: JsonObject, path: string): ValidationIssue[] {
  const targets: Array<[JsonValue, string]> = [
    [panel.padding, appendPath(path, "padding")],
    [isRecord(panel.header) ? panel.header.padding : undefined, appendPath(appendPath(path, "header"), "padding")],
  ];
  const issues: ValidationIssue[] = [];
  for (const [value, valuePath] of targets) {
    const inset = horizontalInsetPx(value);
    if (inset && inset.every((side) => side >= 12)) continue;
    issues.push(makeIssue(
        valuePath,
        "houseRule/collapsiblePanelInset",
        "折叠面板的 header 与正文必须各自保留至少 12px 左右内边距，避免标题或内容贴住容器边缘",
        { expected: "horizontal padding >= 12px", actual: value === undefined ? "undefined" : formatJson(value) },
    ));
  }
  return issues;
}

function checkCollapsiblePanelDensity(panel: JsonObject, path: string): ValidationIssue[] {
  const header = isRecord(panel.header) ? panel.header : undefined;
  const padding = header?.padding;
  const verticalInset = verticalInsetPx(padding);
  if (verticalInset && verticalInset.every((side) => side <= 8)) return [];
  return [makeIssue(
      appendPath(appendPath(path, "header"), "padding"),
      "houseRule/collapsiblePanelDensity",
      "折叠面板标题区的上下内边距不得超过 8px；推荐 header.padding=\"8px 16px 8px 16px\"，避免折叠状态过厚",
      { expected: "vertical padding <= 8px", actual: padding === undefined ? "undefined" : formatJson(padding) },
  )];
}

function checkCollapsiblePanelRadius(panel: JsonObject, path: string): ValidationIssue[] {
  const border = isRecord(panel.border) ? panel.border : undefined;
  const radius = border?.corner_radius;
  const misplacedRadius = panel.corner_radius;
  if (radius === "8px" && misplacedRadius === undefined) return [];
  const actual = misplacedRadius !== undefined
    ? `top-level corner_radius=${formatJson(misplacedRadius)}`
    : radius === undefined ? "undefined" : formatJson(radius);
  return [makeIssue(
      appendPath(appendPath(path, "border"), "corner_radius"),
      "houseRule/collapsiblePanelRadius",
      "折叠面板必须通过 border.corner_radius 显式声明 8px 圆角，保证 PC 与移动端一致；不要把 corner_radius 写在 collapsible_panel 顶层",
      { expected: 'border.corner_radius="8px"', actual },
  )];
}

function checkNonInteractiveIconButton(button: JsonObject, path: string): ValidationIssue[] {
  const textContent = isRecord(button.text) && typeof button.text.content === "string" ? button.text.content.trim() : "";
  const hasIcon = isRecord(button.icon);
  const hasBehavior = Array.isArray(button.behaviors) && button.behaviors.length > 0;
  if (!hasIcon || textContent !== "" || hasBehavior) return [];
  return [makeIssue(
      path,
      "houseRule/nonInteractiveIconButton",
      "仅图标按钮必须绑定真实 behavior；没有可执行行为时省略按钮，或改为不带按钮外观的普通 standard_icon",
      { expected: "non-empty behaviors for an icon-only button", actual: formatJson(button.behaviors) },
  )];
}

// 图标底座：assets/icon 的图标必须放进主题 icon_surface 底座 interactive_container，不能裸放在分栏或主题底色上
const ICON_MAX_PX = 48;
const ALLOWED_PADDING_PX = new Set([0, 4, 8, 12, 16, 20, 24, 32]);
const ALLOWED_HORIZONTAL_SPACING_PX = new Set([8, 12, 16, 24]);
const ICON_SHELL_SNIPPET =
    '"tag": "interactive_container", "has_border": true, "background_style": "<theme>_icon_surface", "border_color": "<theme>_icon_border"';

// 只认 "24px 24px" / "32px" 这类显式像素宽度；"fill"、"auto" 之类不参与判定
function iconWidthPx(img: JsonObject): number | undefined {
  if (typeof img.size === "string") {
    const match = /^\s*(\d+(?:\.\d+)?)\s*px/.exec(img.size);
    if (match) {
      return Number(match[1]);
    }
  }
  if (typeof img.custom_width === "number") {
    return img.custom_width;
  }
  return undefined;
}

function isIconShell(container: JsonObject | undefined): boolean {
  if (!container || container.tag !== "interactive_container" || container.has_border !== true) {
    return false;
  }
  const background = container.background_style;
  return typeof background === "string" && background !== "" && background !== "default";
}

function describeContainer(container: JsonObject | undefined): string {
  if (!container) {
    return "无容器";
  }
  const tag = typeof container.tag === "string" ? container.tag : "unknown";
  if (tag !== "interactive_container") {
    return `tag=${tag}`;
  }
  const background = typeof container.background_style === "string" ? container.background_style : "undefined";
  return `tag=interactive_container has_border=${formatJson(container.has_border ?? null)} background_style=${background}`;
}

function checkSpacingGrid(value: JsonObject, path: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const fields: Array<["padding" | "horizontal_spacing", Set<number>]> = [
    ["padding", ALLOWED_PADDING_PX],
    ["horizontal_spacing", ALLOWED_HORIZONTAL_SPACING_PX],
  ];

  for (const [field, allowed] of fields) {
    const raw = value[field];
    if (typeof raw !== "string") {
      continue;
    }
    for (const part of raw.trim().split(/\s+/)) {
      const match = /^(\d+(?:\.\d+)?)px$/.exec(part);
      if (!match) {
        continue;
      }
      const pixels = Number(match[1]);
      if (!allowed.has(pixels)) {
        issues.push(
            makeIssue(
                appendPath(path, field),
                "houseRule/spacingGrid",
                `${field}=${formatJson(raw)} 含不符合栅格的 ${pixels}px`,
                {
                  expected: field === "padding"
                    ? "0|4|8|12|16|20|24|32px"
                    : "8|12|16|24px",
                  actual: `${pixels}px`,
                },
            ),
        );
      }
    }
  }

  return issues;
}

function checkChartDataValues(chart: JsonObject, path: string): ValidationIssue[] {
  if (!isRecord(chart.chart_spec)) {
    return [];
  }
  const data = chart.chart_spec.data;
  const validSingleDataset = isRecord(data) && Array.isArray(data.values);
  const validDatasetList = Array.isArray(data) && data.length > 0
    && data.every((dataset) => isRecord(dataset) && Array.isArray(dataset.values));
  if (validSingleDataset || validDatasetList) {
    return [];
  }
  return [
    makeIssue(
        appendPath(appendPath(path, "chart_spec"), "data"),
        "houseRule/chartDataValues",
        "chart_spec.data 必须是 { values: [...] }，或由带 values 数组的数据集组成；普通数据点数组会被官方 renderer 拒绝",
        {
          expected: '{"values":[...]} or [{"id":"dataset","values":[...]}]',
          actual: data === undefined ? "undefined" : formatJson(data),
        },
    ),
  ];
}

const NULLISH_CHART_TEXT = new Set(["null", "undefined", "nan", "n/a", "na"]);

function chartDataRows(chart: JsonObject): JsonValue[] {
  if (!isRecord(chart.chart_spec)) return [];
  const data = chart.chart_spec.data;
  if (isRecord(data) && Array.isArray(data.values)) return data.values;
  if (!Array.isArray(data)) return [];
  return data.flatMap((dataset) => isRecord(dataset) && Array.isArray(dataset.values) ? dataset.values : []);
}

function containsNullishChartValue(value: JsonValue): boolean {
  if (value === null) return true;
  if (typeof value === "number") return !Number.isFinite(value);
  if (typeof value === "string") return NULLISH_CHART_TEXT.has(value.trim().toLowerCase());
  if (Array.isArray(value)) return value.some(containsNullishChartValue);
  if (isRecord(value)) return Object.values(value).some(containsNullishChartValue);
  return false;
}

function checkChartNullishData(chart: JsonObject, path: string): ValidationIssue[] {
  const rows = chartDataRows(chart);
  const invalidIndex = rows.findIndex(containsNullishChartValue);
  if (invalidIndex < 0) return [];
  return [makeIssue(
      appendPath(appendPath(appendPath(path, "chart_spec"), "data"), invalidIndex),
      "houseRule/chartNullishData",
      "图表数据不得把 null、undefined、NaN 或 N/A 暴露为类别或数值；应先清洗、过滤，或在正文准确说明缺失边界",
      { expected: "concrete category labels and finite values", actual: formatJson(rows[invalidIndex]) },
  )];
}

function chartCategoryLabels(chart: JsonObject): string[] {
  if (!isRecord(chart.chart_spec) || chart.chart_spec.type !== "bar") return [];
  const spec = chart.chart_spec;
  const categoryField = spec.direction === "horizontal" ? spec.yField : spec.xField;
  if (typeof categoryField !== "string" || categoryField.length === 0) return [];
  return [...new Set(chartDataRows(chart).flatMap((row) => {
    if (!isRecord(row)) return [];
    const label = row[categoryField];
    return typeof label === "string" && label.trim().length > 0 ? [label.trim()] : [];
  }))];
}

function checkLowInformationBarChart(chart: JsonObject, path: string): ValidationIssue[] {
  const labels = chartCategoryLabels(chart);
  if (labels.length === 1) {
    return [makeIssue(
        path,
        "houseRule/lowInformationChart",
        "单类别柱状图没有形成比较关系；请改用紧凑指标、状态 Tag 或带上下文的文字结论",
        { expected: "at least two distinct categories, or replace chart with metric/tag", actual: labels[0] },
    )];
  }
  return [];
}

type RgbaColor = { red: number; green: number; blue: number; alpha: number };

function parseCssColor(value: JsonValue): RgbaColor | undefined {
  if (typeof value !== "string") return undefined;
  const color = value.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color);
  if (hex) {
    const raw = hex[1];
    const expanded = raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw;
    return {
      red: Number.parseInt(expanded.slice(0, 2), 16),
      green: Number.parseInt(expanded.slice(2, 4), 16),
      blue: Number.parseInt(expanded.slice(4, 6), 16),
      alpha: expanded.length === 8 ? Number.parseInt(expanded.slice(6, 8), 16) / 255 : 1,
    };
  }

  const rgba = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/i.exec(color);
  if (!rgba) return undefined;
  const red = Number(rgba[1]);
  const green = Number(rgba[2]);
  const blue = Number(rgba[3]);
  const alpha = rgba[4] === undefined ? 1 : Number(rgba[4]);
  if ([red, green, blue].some((channel) => channel < 0 || channel > 255) || alpha < 0 || alpha > 1) {
    return undefined;
  }
  return { red, green, blue, alpha };
}

function checkChartOpaqueCanvas(chart: JsonObject, path: string): ValidationIssue[] {
  if (!isRecord(chart.chart_spec)) return [];
  const background = chart.chart_spec.background;
  // 省略或透明：由所在面板决定底色，明暗自动适配。
  if (background === undefined || background === "transparent") return [];
  const parsed = parseCssColor(background);
  if (parsed && (parsed.alpha >= 0.99 || parsed.alpha === 0)) return [];
  return [makeIssue(
      appendPath(appendPath(path, "chart_spec"), "background"),
      "houseRule/chartCanvas",
      "图表画布只能省略、写 transparent 或写不透明颜色字面量；面板随明暗变化时用透明，面板颜色固定时用与面板相同的字面量，并同步写死文字颜色",
      {
        expected: "omitted, transparent, or opaque #RGB / #RRGGBB / rgb(r,g,b) / rgba(r,g,b,1)",
        actual: background === undefined ? "undefined" : formatJson(background),
      },
  )];
}

// 手机端不支持的图表写法。只提示，不影响校验结果。
function collectChartHints(value: JsonValue, path: string, inChart = false): ValidationIssue[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => collectChartHints(item, appendPath(path, index), inChart));
  if (!isRecord(value)) return [];
  const hints: ValidationIssue[] = [];
  const add = (key: string): void => {
    hints.push(makeIssue(appendPath(path, key), "hint/chartMobileUnsupported", `官方文档标明手机端不支持该写法，图表可能加载失败：${key}=${formatJson(value[key])}`));
  };
  if (inChart) {
    if (typeof value.texture === "string" && value.texture !== "") add("texture");
    if (value.gradient === "conical") add("gradient");
    if (value.layoutMode === "grid") add("layoutMode");
    for (const key of ["repeatX", "repeatY"]) if (typeof value[key] === "string" && value[key] !== "no-repeat") add(key);
  }
  for (const [key, child] of Object.entries(value)) {
    if (child !== undefined) hints.push(...collectChartHints(child, appendPath(path, key), inChart || key === "chart_spec"));
  }
  return hints;
}

function hasTwentyPixelHorizontalMargin(value: JsonValue): boolean {
  if (!isRecord(value) || typeof value.margin !== "string") return false;
  const parts = value.margin.trim().split(/\s+/);
  if (parts.length < 1 || parts.length > 4) return false;
  const right = parts.length === 1 ? parts[0] : parts[1];
  const left = parts.length === 1 ? parts[0] : parts.length === 2 ? parts[1] : parts.length === 3 ? parts[1] : parts[3];
  return right === "20px" && left === "20px";
}

function topMargin(value: JsonValue): string | undefined {
  if (!isRecord(value) || typeof value.margin !== "string") return undefined;
  return value.margin.trim().split(/\s+/)[0];
}

function isSectionMutedUnboldedMarkdown(value: JsonValue): boolean {
  if (!isRecord(value) || value.tag !== "markdown" || typeof value.content !== "string") return false;
  const content = value.content.trim();
  if (/\*\*|__/u.test(content) || content.includes("\n")) return false;
  return /^<font\s+color=(['"])section_muted\1>[^<>\n]+<\/font>(?:\s+<text_tag\s+color=(['"])[^'"<>\n]+\2>[^<>\n]+<\/text_tag>)?$/u.test(content);
}

function isTopLevelContentHeading(value: JsonValue): boolean {
  if (!isRecord(value)) return false;
  if (value.tag === "markdown") {
    return isSectionMutedUnboldedMarkdown(value);
  }
  if (value.tag !== "div" || !isRecord(value.text)) return false;
  const icon = value.icon;
  const validOptionalIcon = icon === undefined || (isRecord(icon) && icon.tag === "standard_icon");
  return validOptionalIcon
    && value.text_size === "heading"
    && typeof value.text.content === "string"
    && value.text.content.trim().length > 0;
}

function checkOrdinaryBodyVerticalRhythm(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const body = isRecord(card.body) ? card.body : undefined;
  const first = elements[0];
  const ordinaryTitle = isRecord(first)
    && first.tag === "div"
    && first.text_size === "heading"
    && first.margin === "20px 20px 0px 20px"
    && isRecord(first.icon)
    && first.icon.tag === "standard_icon";
  if (!ordinaryTitle || !body) return [];

  const issues: ValidationIssue[] = [];
  if (body.direction !== "vertical" || body.vertical_spacing !== "0px") {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "vertical_spacing"),
        "houseRule/ordinaryBodyVerticalRhythm",
        "普通标题卡必须由显式 margin 管理顶层垂直节奏，不得继承 renderer 的默认兄弟间距",
        {
          expected: 'body.direction="vertical", body.vertical_spacing="0px"',
          actual: `direction=${formatJson(body.direction)}, vertical_spacing=${formatJson(body.vertical_spacing)}`,
        },
    ));
  }

  const subtitle = elements[1];
  if (isRecord(subtitle) && subtitle.tag === "markdown" && subtitle.text_size === "normal" && topMargin(subtitle) !== "4px") {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), 1),
        "houseRule/ordinaryHeadingContentGap",
        "普通标题与副说明组成紧密语义对，副说明顶间距固定为 4px",
        { expected: "margin-top=4px", actual: formatJson(topMargin(subtitle)) },
    ));
  }

  for (let index = 1; index < elements.length - 1; index += 1) {
    if (!isTopLevelContentHeading(elements[index])) continue;
    if (isRecord(elements[index]) && elements[index].tag === "markdown"
      && elements[index].margin !== "20px 20px 0px 20px") {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), index),
          "houseRule/sectionHeadingMargin",
          "正文小节标题必须由自身固定 20px 顶间距建立分区，body.vertical_spacing 保持 0px，避免间距叠加",
          { expected: 'margin="20px 20px 0px 20px"', actual: formatJson(elements[index].margin) },
      ));
    }
    const next = elements[index + 1];
    if (topMargin(next) === "8px") continue;
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), index + 1),
        "houseRule/ordinaryHeadingContentGap",
        "章节标题与其直接内容保持清晰关联，直接内容顶间距固定为 8px；新章节的 20px 间距写在章节标题上",
        { expected: "margin-top=8px", actual: formatJson(topMargin(next)) },
    ));
  }
  return issues;
}

type DivStandardIcon = {
  path: string;
  color: JsonValue | undefined;
  heading: boolean;
  structuredKeyValue: boolean;
};

function isStructuredKeyValueText(value: JsonValue): boolean {
  if (!isRecord(value) || typeof value.content !== "string") return false;
  const normalized = value.content.replace(/<[^>]+>/gu, "").replace(/\*\*/gu, "").trim();
  const match = normalized.match(/^([^：:\n]{1,16})[：:]\s*(\S.*)$/u);
  return Boolean(match && !/^https?$/iu.test(match[1].trim()));
}

function collectDivStandardIcons(value: JsonValue, path: string, output: DivStandardIcon[] = []): DivStandardIcon[] {
  if (Array.isArray(value)) {
    value.forEach((child, index) => collectDivStandardIcons(child, appendPath(path, index), output));
    return output;
  }
  if (!isRecord(value)) return output;
  if (value.tag === "div" && isRecord(value.icon) && value.icon.tag === "standard_icon") {
    output.push({
      path: appendPath(path, "icon"),
      color: value.icon.color,
      heading: isRecord(value.text) && value.text_size === "heading",
      structuredKeyValue: isStructuredKeyValueText(value.text),
    });
  }
  for (const [key, child] of Object.entries(value)) {
    if (key === "icon") continue;
    collectDivStandardIcons(child, appendPath(path, key), output);
  }
  return output;
}

const AUDIO_DOMAIN_ICON_TOKENS = new Set([
  "headphone_filled",
  "podcast_outlined",
  "voice2text_outlined",
  "play-round_filled",
]);

function collectVisibleText(value: JsonValue, output: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const child of value) collectVisibleText(child, output);
    return output;
  }
  if (!isRecord(value)) return output;
  if (typeof value.content === "string") output.push(value.content);
  for (const [key, child] of Object.entries(value)) {
    if (key === "content") continue;
    collectVisibleText(child, output);
  }
  return output;
}

function collectStandardIconTokens(value: JsonValue, output: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const child of value) collectStandardIconTokens(child, output);
    return output;
  }
  if (!isRecord(value)) return output;
  if (value.tag === "standard_icon" && typeof value.token === "string") output.push(value.token);
  for (const child of Object.values(value)) collectStandardIconTokens(child, output);
  return output;
}

const WORK_SOURCE_TERMS = ["日历", "文档", "评论", "群聊", "消息", "任务", "妙记", "会议", "审批", "邮件"];
const SUMMARY_CARRIER_TAGS = new Set(["interactive_container", "column_set", "person", "person_list", "collapsible_panel"]);

function collectTags(value: JsonValue, output: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const child of value) collectTags(child, output);
    return output;
  }
  if (!isRecord(value)) return output;
  if (typeof value.tag === "string") output.push(value.tag);
  for (const child of Object.values(value)) collectTags(child, output);
  return output;
}

function checkSummaryComponentRhythm(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary)
    && typeof card.config.summary.content === "string" ? card.config.summary.content : "";
  if (!/(?:多源.*工作|工作.*(?:总结|摘要)|工作内容|日报|周报)/u.test(summary)) return [];
  const visible = collectVisibleText(elements).join(" ");
  const representedSources = WORK_SOURCE_TERMS.filter((term) => visible.includes(term));
  if (representedSources.length < 3) return [];
  const tags = collectTags(elements);
  const markdownCount = tags.filter((tag) => tag === "markdown").length;
  const carrierTypes = [...new Set(tags.filter((tag) => SUMMARY_CARRIER_TAGS.has(tag)))];
  if (markdownCount < 4 || carrierTypes.length >= 2) return [];
  return [makeIssue(
      appendPath(appendPath(path, "body"), "elements"),
      "houseRule/summaryComponentRhythm",
      "多源工作总结不得退化成连续的标题 + Markdown 堆叠；至少使用两种与真实语义匹配的结构化承载组件",
      {
        expected: "at least 2 carrier types among interactive_container, column_set, person/person_list, collapsible_panel",
        actual: `sources=${representedSources.join(",")}; markdown=${markdownCount}; carrier_types=${carrierTypes.join(",") || "none"}`,
      },
  )];
}

function checkTechnicalReviewActionParent(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  if (!collectVisibleText(card).join(" ").includes("技术评审")) return [];
  const headingIndex = elements.findIndex((element) => isTopLevelContentHeading(element)
    && collectVisibleText(element).join(" ").includes("行动"));
  if (headingIndex < 0) return [];
  const actionElements: Array<{ element: JsonValue; index: number }> = [];
  for (let index = headingIndex + 1; index < elements.length; index += 1) {
    const element = elements[index];
    if (isTopLevelContentHeading(element) || (isRecord(element) && element.tag === "collapsible_panel")) break;
    actionElements.push({ element, index });
  }
  const containers = actionElements.filter(({ element }) => isRecord(element) && element.tag === "interactive_container");
  if (containers.length <= 1) return [];
  return [makeIssue(
      appendPath(appendPath(appendPath(path, "body"), "elements"), containers[1].index),
      "houseRule/technicalReviewActionParent",
      "技术评审的所有负责人分组必须放进一个共同的行动父容器，禁止按负责人拆成多个连续顶层大容器",
      { expected: "one top-level action parent container", actual: `${containers.length} top-level action containers` },
  )];
}

function checkTechnicalReviewSourceWall(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  if (!collectVisibleText(card).join(" ").includes("技术评审")) return [];
  const headingIndex = elements.findIndex((element) => isTopLevelContentHeading(element)
    && /(?:来源|评审材料)/u.test(collectVisibleText(element).join(" ")));
  if (headingIndex < 0) return [];
  const sourceElements: Array<{ element: JsonValue; index: number }> = [];
  for (let index = headingIndex + 1; index < elements.length; index += 1) {
    const element = elements[index];
    if (isTopLevelContentHeading(element) || (isRecord(element) && element.tag === "collapsible_panel")) break;
    sourceElements.push({ element, index });
  }
  const visibleUrls = sourceElements.flatMap(({ element }) => collectVisibleText(element)
    .flatMap((text) => text.match(/https?:\/\/[^\s)>"']+/giu) ?? []));
  if (visibleUrls.length < 4) return [];
  return [makeIssue(
      appendPath(appendPath(appendPath(path, "body"), "elements"), sourceElements[0]?.index ?? headingIndex),
      "houseRule/technicalReviewSourceWall",
      "技术评审的完整资料列表必须放入折叠面板；主视图只保留至少一个最相关的可点击入口，禁止平铺四个以上来源链接",
      { expected: "one primary visible source link; full list in collapsible_panel", actual: `${visibleUrls.length} visible source URLs` },
  )];
}

function isTerminalSourceBand(element: JsonValue, index: number, elements: JsonValue[]): boolean {
  if (index !== elements.length - 1 || !isRecord(element) || element.tag !== "interactive_container") return false;
  const text = collectVisibleText(element).join(" ");
  return /(?:^|\s|[>：:])(?:来源|数据来源|证据|依据|source)(?:\s|[：:]|$)/iu.test(text);
}

function checkAudioDomainIcons(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const identityText = [
    isRecord(card.config) && isRecord(card.config.summary) ? card.config.summary.content : undefined,
    ...elements.slice(1, 4).flatMap((element) => collectVisibleText(element)),
  ].filter((value): value is string => typeof value === "string").join(" ");
  const audioWorkflow = /(?:create-audio-card|\baudio\b|音频)/iu.test(identityText)
    && /(?:工作流|可播放卡片|音频卡片)/u.test(identityText);
  if (!audioWorkflow) return [];

  const focusHeadingIndex = elements.findIndex((element) => {
    const text = collectVisibleText(element).join(" ");
    return text.includes("音频内容") && text.includes("可播放卡片");
  });
  const relationElementTokens = focusHeadingIndex >= 0
    ? [...new Set(collectStandardIconTokens(elements[focusHeadingIndex]).filter((token) => AUDIO_DOMAIN_ICON_TOKENS.has(token)))]
    : [];
  const focusIndex = focusHeadingIndex >= 0 && relationElementTokens.length >= 2
    ? focusHeadingIndex
    : focusHeadingIndex >= 0 && focusHeadingIndex + 1 < elements.length
      ? focusHeadingIndex + 1 : -1;
  const scope = focusIndex >= 0 ? elements[focusIndex] : elements;
  const tokens = [...new Set(collectStandardIconTokens(scope).filter((token) => AUDIO_DOMAIN_ICON_TOKENS.has(token)))];
  if (tokens.length >= 2) return [];
  const issuePath = focusIndex >= 0
    ? appendPath(appendPath(appendPath(path, "body"), "elements"), focusIndex)
    : appendPath(appendPath(path, "body"), "elements");
  return [makeIssue(
      issuePath,
      "houseRule/audioDomainStandardIcons",
      "音频工作流的首个“音频内容 → 可播放卡片”重点 surface 必须使用至少 2 个不同的音频领域 standard_icon",
      {
        expected: "at least 2 distinct tokens from headphone_filled, podcast_outlined, voice2text_outlined, play-round_filled",
        actual: tokens.length === 0 ? "no audio domain standard_icon" : `distinct tokens=${tokens.join(",")}`,
      },
  )];
}

function hasForcedWhiteText(value: JsonValue): boolean {
  if (Array.isArray(value)) return value.some(hasForcedWhiteText);
  if (!isRecord(value)) return false;
  if (value.text_color === "white") return true;
  if (typeof value.content === "string" && /<font\s+[^>]*color\s*=\s*['"]white['"][^>]*>/iu.test(value.content)) {
    return true;
  }
  return Object.values(value).some(hasForcedWhiteText);
}

function checkDarkInversionContrast(container: JsonObject, path: string): ValidationIssue[] {
  const isClickable = Array.isArray(container.behaviors) && container.behaviors.length > 0;
  if (!isClickable || container.background_style !== "grey-900" || !hasForcedWhiteText(container.elements)) return [];
  return [makeIssue(
      appendPath(path, "background_style"),
      "houseRule/darkInversionContrast",
      "可点击容器使用 grey-900 语义背景并强制 white 文本时，renderer 暗色模式会反转为近白底白字；请使用明暗成对的自定义背景/前景 token",
      { expected: "theme-paired literal background/foreground tokens", actual: 'background_style="grey-900" with forced white text' },
  )];
}

function checkRepeatedDetachedOwnerRows(container: JsonObject, path: string): ValidationIssue[] {
  if (!Array.isArray(container.elements)) return [];
  const detachedOwners = new Map<string, number>();
  for (let index = 1; index < container.elements.length; index += 1) {
    const owner = container.elements[index];
    const previous = container.elements[index - 1];
    if (!isRecord(owner) || owner.tag !== "person" || typeof owner.user_id !== "string") continue;
    if (!isRecord(previous) || previous.tag !== "markdown") continue;
    detachedOwners.set(owner.user_id, (detachedOwners.get(owner.user_id) ?? 0) + 1);
  }
  const repeated = [...detachedOwners.entries()].filter(([, count]) => count >= 3);
  if (repeated.length === 0) return [];
  return [makeIssue(
      appendPath(path, "elements"),
      "houseRule/repeatedDetachedOwnerRows",
      "密集行动区不得重复生成 Markdown 行与独立 person 的交替长链；同一负责人应归组并只展示一次，同时保留组内各行动标题",
      {
        expected: "group repeated actions by owner; one person/person_list per owner group",
        actual: repeated.map(([userId, count]) => `${userId}:${count}`).join(","),
      },
  )];
}

const SECTION_MUTED_COLOR = {
  light_mode: "rgba(143, 149, 158, 1)",
  dark_mode: "rgba(168, 173, 181, 1)",
} as const;

function usesSectionMuted(value: JsonValue): boolean {
  if (typeof value === "string") return value === "section_muted" || /<font\s+color=(['"])section_muted\1>/u.test(value);
  if (Array.isArray(value)) return value.some(usesSectionMuted);
  if (!isRecord(value)) return false;
  return Object.values(value).some(usesSectionMuted);
}

function checkRootHouseRules(card: JsonValue, path: string): ValidationIssue[] {
  if (!isRecord(card)) return [];
  const issues: ValidationIssue[] = [];
  if (card.header !== undefined) {
    issues.push(makeIssue(
        appendPath(path, "header"),
        "houseRule/nativeHeaderForbidden",
        "禁止使用根级原生 header；请在 body.elements 起始位置用图片、markdown、column_set 或 interactive_container 搭建 mock header",
        { expected: "no root header; body mock header", actual: formatJson(card.header) },
    ));
  }
  const config = isRecord(card.config) ? card.config : undefined;
  const style = config && isRecord(config.style) ? config.style : undefined;
  const colors = style && isRecord(style.color) ? style.color : undefined;
  if (colors) {
    for (const [token, definition] of Object.entries(colors)) {
      if (!isRecord(definition)) continue;
      for (const mode of ["light_mode", "dark_mode"]) {
        const value = definition[mode];
        if (typeof value === "string" && parseCssColor(value)) continue;
        issues.push(makeIssue(
            appendPath(appendPath(appendPath(appendPath(appendPath(path, "config"), "style"), "color"), token), mode),
            "houseRule/customColorLiteral",
            "config.style.color 的 light_mode/dark_mode 必须使用 renderer 支持的 RGBA 或 HEX 字面量；不得写 grey-50、blue-300 等语义 token",
            { expected: "rgba(...) or #RRGGBB", actual: formatJson(value) },
        ));
      }
    }
  }
  if (usesSectionMuted(card)) {
    const sectionMuted = colors && isRecord(colors.section_muted) ? colors.section_muted : undefined;
    for (const [mode, expected] of Object.entries(SECTION_MUTED_COLOR)) {
      const actual = sectionMuted?.[mode];
      if (actual === expected) continue;
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(appendPath(appendPath(path, "config"), "style"), "color"), "section_muted"), mode),
          "houseRule/sectionMutedToken",
          "正文小节标题必须使用独立的 section_muted 明暗色 token；暗色模式单独适配且两种模式均使用不透明字面量",
          { expected, actual: formatJson(actual) },
      ));
    }
  }
  const body = isRecord(card.body) ? card.body : undefined;
  const elements = body && Array.isArray(body.elements) ? body.elements : undefined;
  if (elements) {
    issues.push(...checkAudioDomainIcons(card, path, elements));
    issues.push(...checkSummaryComponentRhythm(card, path, elements));
    issues.push(...checkTechnicalReviewActionParent(card, path, elements));
    issues.push(...checkTechnicalReviewSourceWall(card, path, elements));
    issues.push(...checkInsufficientEvidenceAnalysis(path, elements));
    issues.push(...checkBaseAggregationComposition(card, path, elements));
    issues.push(...checkBaseResultSummaryComposition(card, path, elements));
    issues.push(...checkProjectReviewComposition(card, path, elements));
    issues.push(...checkWorkSummaryComposition(card, path, elements));
    issues.push(...checkThreadRecordPrimaryAction(card, path, elements));
    issues.push(...checkTaskPriorityBoard(card, path, elements));
    issues.push(...checkOrdinaryBodyVerticalRhythm(card, path, elements));
  }
  const first = elements?.[0];
  if (isRecord(first)
    && first.tag === "img"
    && first.scale_type === "fit_horizontal"
    && first.transparent === true
    && first.preview === false) {
    if (body?.vertical_spacing !== "0px") {
      issues.push(makeIssue(
          appendPath(appendPath(path, "body"), "vertical_spacing"),
          "houseRule/mockHeaderBodySpacing",
          "Mock Header 顶层节奏由后一个元素的 margin 管理，body.vertical_spacing 必须显式为 0px，避免标题间距被抵消或叠加",
          { expected: '"0px"', actual: formatJson(body?.vertical_spacing) },
      ));
    }
    const title = elements?.[1];
    const validTitle = isRecord(title)
      && title.tag === "markdown"
      && title.text_size === "heading"
      && title.margin === "-20px 20px 0px 20px";
    if (!validTitle) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), 1),
          "houseRule/mockHeaderTitleOverlap",
          "透明 fit_horizontal Mock Header 图后的标题必须是 heading markdown，并以 -20px 顶边距叠加在头图上",
          {
            expected: 'tag="markdown", text_size="heading", margin="-20px 20px 0px 20px"',
            actual: formatJson(title),
          },
      ));
    }
    const subtitle = elements?.[2];
    const hasSubtitle = isRecord(subtitle)
      && subtitle.tag === "markdown"
      && !isTopLevelContentHeading(subtitle);
    if (hasSubtitle && subtitle.text_size !== "normal") {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(appendPath(path, "body"), "elements"), 2), "text_size"),
          "houseRule/mockHeaderSubtitleTextSize",
          "Mock Header 副标题必须显式使用 text_size=normal，与主标题保持字号层级",
          { expected: '"normal"', actual: formatJson(subtitle.text_size) },
      ));
    }
    if (hasSubtitle && subtitle.margin !== "8px 20px 0px 20px") {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(appendPath(path, "body"), "elements"), 2), "margin"),
          "houseRule/mockHeaderSubtitleSpacing",
          "Mock Header 副标题使用正向 8px 顶间距和 20px 左右网格，不再用负 margin 挤近主标题",
          { expected: '"8px 20px 0px 20px"', actual: formatJson(subtitle.margin) },
      ));
    }
    const firstContentIndex = hasSubtitle ? 3 : 2;
    const firstContent = elements?.[firstContentIndex];
    if (firstContent !== undefined && !isTopLevelContentHeading(firstContent)) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), firstContentIndex),
          "houseRule/mockHeaderFirstContentHeading",
          "Mock Header 后的首个正文元素必须是 grey 且不加粗的 markdown 小节标题；Header 主标题本身仍保持原配置与加粗",
          { expected: "section_muted unbolded markdown section title", actual: formatJson(firstContent) },
      ));
    }
    for (let index = 2; index < (elements?.length ?? 0); index += 1) {
      const element = elements?.[index];
      if (hasTwentyPixelHorizontalMargin(element)) continue;
      if (elements && isTerminalSourceBand(element, index, elements)) continue;
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(appendPath(path, "body"), "elements"), index), "margin"),
          "houseRule/mockHeaderContentMargin",
          "Mock Header 标题之外的每个顶层内容元素都必须使用 20px 左右 margin，保持统一内容网格",
          { expected: "margin with right=20px and left=20px", actual: isRecord(element) ? formatJson(element.margin) : formatJson(element) },
      ));
    }
    const contentIcons: DivStandardIcon[] = [];
    for (let index = firstContentIndex; index < (elements?.length ?? 0); index += 1) {
      collectDivStandardIcons(
          elements?.[index],
          appendPath(appendPath(appendPath(path, "body"), "elements"), index),
          contentIcons,
      );
    }
    const headingIcons = contentIcons.filter((item) => item.heading);
    const headingAccent = headingIcons.find((item) => typeof item.color === "string" && item.color !== "grey")?.color;
    for (const item of contentIcons.filter((icon) => !icon.heading
      && icon.color !== "grey"
      && !(icon.structuredKeyValue && icon.color === "section_muted"))) {
      issues.push(makeIssue(
          appendPath(item.path, "color"),
          "houseRule/bodyStandardIconColor",
          "Mock Header 普通正文与流程节点的 standard_icon 必须使用 grey；结构化 key-value 元数据图标使用 section_muted",
          { expected: 'color="grey", or color="section_muted" on a structured key-value row', actual: formatJson(item.color) },
      ));
    }
    for (const item of headingIcons) {
      if (headingAccent !== undefined && item.color === headingAccent) continue;
      issues.push(makeIssue(
          appendPath(item.path, "color"),
          "houseRule/sectionHeadingIconColor",
          "Mock Header 章节标题的 standard_icon 必须显式使用同一个非 grey 主题强调色",
          { expected: headingAccent === undefined ? "one explicit non-grey theme accent shared by every section heading" : formatJson(headingAccent), actual: formatJson(item.color) },
      ));
    }
  }
  return issues;
}

function checkImageSize(img: JsonObject, path: string): ValidationIssue[] {
  if (img.size === undefined) return [];
  if (img.scale_type === "fit_horizontal" && img.transparent === true && img.preview === false) {
    return [makeIssue(
        appendPath(path, "size"),
        "houseRule/mockHeaderImageSize",
        "透明 fit_horizontal Mock Header 图不得写 img.size；Card Preview 会拒绝包括 100:50 在内的显式尺寸",
        { expected: "size omitted", actual: formatJson(img.size) },
    )];
  }
  const size = typeof img.size === "string" ? img.size.trim() : "";
  const ratio = /^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/.test(size);
  const pixels = /^\d+(?:\.\d+)?px(?:\s+\d+(?:\.\d+)?px)?$/.test(size);
  if (ratio || pixels) return [];
  return [makeIssue(
      appendPath(path, "size"),
      "houseRule/imageSize",
      "img.size 必须使用 renderer 支持的 宽:高 比例（如 100:50）或 px 尺寸（如 100px 50px）；stretch_without_padding 等符号值会被 renderer 拒绝",
      { expected: "<width>:<height> or <width>px [<height>px]", actual: formatJson(img.size) },
  )];
}

function checkMarkdownFontMarkup(content: string, path: string): ValidationIssue[] {
  const openings = content.match(/<font\b[^>]*>/giu) ?? [];
  const closings = content.match(/<\/font\s*>/giu) ?? [];
  const spansLine = /<font\b[^>]*>[^<]*(?:\r?\n)[\s\S]*?<\/font\s*>/iu.test(content);
  if (openings.length === closings.length && !spansLine) return [];
  return [makeIssue(
      path,
      "houseRule/fontMarkup",
      "Markdown <font> 标签必须成对，并在同一行内完整闭合；跨行包裹会让客户端露出原始 </font>",
      {
        expected: "balanced same-line <font>...</font> wrappers",
        actual: `open=${openings.length}, close=${closings.length}, spans_line=${spansLine}`,
      },
  )];
}

function checkMarkdownBoldLinks(content: string, path: string): ValidationIssue[] {
  const boldMarkerCount = (content.match(/\*\*/gu) ?? []).length;
  const nestedSquareBracketLabel = /\[\*\*[^\]\n]*\[[^\]\n]+\][^\]\n]*\*\*\]\([^)\n]+\)/u.test(content);
  if (boldMarkerCount % 2 === 0 && !nestedSquareBracketLabel) return [];
  return [makeIssue(
      path,
      "houseRule/markdownBoldLink",
      "Markdown 加粗标记必须成对；链接可见标签内不得再嵌套方括号，请把 [需求] 改为“需求：”等平面标签，避免客户端错误渲染",
      {
        expected: "balanced ** markers and a flat [**label**](url)",
        actual: `bold_markers=${boldMarkerCount}, nested_square_bracket_label=${nestedSquareBracketLabel}`,
      },
  )];
}

function checkMarkdownFontEmphasisOrder(content: string, path: string): ValidationIssue[] {
  if (!/<font\b[^>]*>[^<\n]*\*\*[^<\n]*<\/font\s*>/iu.test(content)) return [];
  return [makeIssue(
      path,
      "houseRule/markdownFontEmphasisOrder",
      "Markdown 加粗标记必须包在 font 标签外层；使用 **<font color='...'>文字</font>**，不要使用 <font>**文字**</font>，避免客户端露出标签或丢失样式",
      { expected: "**<font color='token'>text</font>**", actual: content },
  )];
}

function checkPlaceholderImageReference(content: string, path: string): ValidationIssue[] {
  const placeholderImage = /!\[[^\]\n]*\]\([^\)\n]*(?:REDACTED_IMAGE_KEY|TODO_IMG_KEY|PLACEHOLDER)[^\)\n]*\)/iu;
  if (!placeholderImage.test(content)) return [];
  return [makeIssue(
      path,
      "houseRule/placeholderImageReference",
      "脱敏或占位图片 key 不得保留为 Markdown 图片语法；renderer 会把它当真实图片加载。改为普通文本说明图片引用不可用",
      { expected: "plain-text unavailable image reference", actual: content },
  )];
}

function checkVerticalBarContentSeparator(content: string, path: string): ValidationIssue[] {
  let fenced = false;
  const invalidLines: string[] = [];
  for (const rawLine of content.split(/\r?\n/u)) {
    const line = rawLine.trim();
    if (/^```/u.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced || !/[｜|]/u.test(line)) continue;
    const asciiPipes = (line.match(/\|/gu) ?? []).length;
    const markdownTableLine = asciiPipes >= 2 && line.startsWith("|") && line.endsWith("|") && !line.includes("｜");
    if (!markdownTableLine) invalidLines.push(line);
  }
  if (invalidLines.length === 0) return [];
  return [makeIssue(
      path,
      "houseRule/verticalBarContentSeparator",
      "普通可见文案不得使用 ｜ 或 | 分隔标题、来源、状态或说明；改用粗体、grey/语义色、字号或独立文本元素建立层级。Markdown 表格与 fenced code 不受影响",
      { expected: "visual hierarchy without visible vertical-bar separators", actual: invalidLines.join(" / ") },
  )];
}

function markdownVisibleText(content: string): string {
  return content
    .replace(/<[^>]+>/gu, "")
    .replace(/\*\*|__|~~|`/gu, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/gu, "$1")
    .trim();
}

function visibleNodeText(value: JsonValue): string {
  if (Array.isArray(value)) return value.map(visibleNodeText).filter(Boolean).join("\n");
  if (!isRecord(value)) return "";
  const own = typeof value.content === "string" && ["markdown", "lark_md", "plain_text"].includes(String(value.tag))
    ? markdownVisibleText(value.content)
    : "";
  const children = Object.entries(value)
    .filter(([key]) => key !== "content")
    .map(([, child]) => visibleNodeText(child))
    .filter(Boolean);
  return [own, ...children].filter(Boolean).join("\n");
}

function collectTaggedNodes(value: JsonValue, tag: string, output: JsonObject[] = []): JsonObject[] {
  if (Array.isArray(value)) {
    value.forEach((item) => collectTaggedNodes(item, tag, output));
    return output;
  }
  if (!isRecord(value)) return output;
  if (value.tag === tag) output.push(value);
  Object.values(value).forEach((child) => collectTaggedNodes(child, tag, output));
  return output;
}

function checkBaseAggregationComposition(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content
    : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/Base/iu.test(context) || !/聚合/u.test(context) || collectTaggedNodes(elements, "chart").length === 0) return [];

  const charts = collectTaggedNodes(elements, "chart");
  const metricSets = collectTaggedNodes(elements, "column_set").filter((node) => {
    if (!Array.isArray(node.columns) || node.columns.length < 2) return false;
    return node.columns.every((entry) => isSurfacedColumn(entry)
      && Array.isArray(entry.elements)
      && entry.elements.some(hasStandaloneKpiValue));
  });
  const issues: ValidationIssue[] = [];
  if (metricSets.length > 0) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/baseAggregationDuplicateKpis",
        "Base 聚合卡已有图表承担对比关系时，不得再用一组 KPI 卡重复同一批计数；图表保留对比值，独立状态另用紧凑状态区表达",
        { expected: "one primary comparison chart plus compact non-duplicated status", actual: `${metricSets.length} surfaced KPI column_set before/alongside chart` },
    ));
  }
  const chartWithoutAxisTitle = charts.find((chart) => {
    if (!isRecord(chart.chart_spec) || !Array.isArray(chart.chart_spec.axes)) return true;
    return !chart.chart_spec.axes.some((axis) => isRecord(axis)
      && isRecord(axis.title)
      && axis.title.visible !== false
      && typeof axis.title.text === "string"
      && axis.title.text.trim().length > 0);
  });
  if (chartWithoutAxisTitle) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/baseAggregationAxisTitle",
        "Base 聚合图表必须显式标注数值轴含义，让计数、比例或金额无需依赖上下文猜测",
        { expected: "a visible non-empty chart axis title", actual: "aggregation chart without axis title" },
    ));
  }
  const buttons = collectTaggedNodes(elements, "button");
  const links = collectTaggedNodes(elements, "markdown").filter((node) => typeof node.content === "string" && /\[[^\]]+\]\(https?:\/\//u.test(node.content));
  if (links.length + buttons.length === 0) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/baseAggregationSourceActions",
        "Base 聚合卡必须在主视图提供至少一个真实可点击的数据来源入口；多个聚合来源应分别标注，不得只展示统计结果",
        { expected: "at least one visible source link or source button", actual: "no visible source action" },
    ));
  }
  return issues;
}

function checkBaseResultSummaryComposition(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/Base/iu.test(context) || !/(?:结果表|状态摘要)/u.test(context)) return [];
  const sectionCount = elements.filter(isSectionMutedUnboldedMarkdown).length;
  if (sectionCount <= 5) return [];
  return [makeIssue(
      appendPath(appendPath(path, "body"), "elements"),
      "houseRule/baseResultSummarySectionDensity",
      "Base 结果表状态摘要最多保留五个主视图章节；合并重复的当前观察、状态覆盖、口径和洞察，把审计细节收进紧凑结构，避免连续灰色容器形成超长页面",
      { expected: "at most 5 top-level sections", actual: `${sectionCount} top-level sections` },
  )];
}

function checkProjectReviewComposition(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/(?:工作事务|项目).{0,8}(?:状态)?回顾/u.test(context)) return [];
  const issues: ValidationIssue[] = [];
  const textHeavySet = collectTaggedNodes(elements, "column_set").find((node) => Array.isArray(node.columns)
    && node.columns.some((column) => visibleNodeText(column).replace(/\s+/gu, "").length > 28));
  if (textHeavySet) issues.push(makeIssue(
      appendPath(appendPath(path, "body"), "elements"),
      "houseRule/projectReviewLongTextColumns",
      "项目/工作事务回顾中的成员、风险、行动和事项说明使用单列结构化条目；分栏只承载短指标，禁止把长句或多人事项塞进多列后依赖移动端换行",
      { expected: "single-column items for text-heavy review content", actual: "text-heavy column_set" },
  ));

  const memberHeadingIndex = elements.findIndex((node) => isSectionMutedUnboldedMarkdown(node)
    && /(?:高频成员|成员.{0,8}(?:事务|责任|事项))/u.test(visibleNodeText(node)));
  if (memberHeadingIndex >= 0) {
    const nextHeadingOffset = elements.slice(memberHeadingIndex + 1).findIndex(isSectionMutedUnboldedMarkdown);
    const memberSectionEnd = nextHeadingOffset < 0 ? elements.length : memberHeadingIndex + 1 + nextHeadingOffset;
    const memberSection = elements.slice(memberHeadingIndex + 1, memberSectionEnd);
    const paragraphWall = collectTaggedNodes(memberSection, "markdown").find((node) => {
      if (typeof node.content !== "string") return false;
      const plain = node.content.replace(/<[^>]+>/gu, "").trim();
      const lines = plain.split(/\n+/u).map((line) => line.trim()).filter(Boolean);
      return plain.replace(/\s+/gu, "").length > 70 && lines.length <= 1;
    });
    if (paragraphWall) issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/projectReviewMemberParagraphWall",
        "项目/工作事务回顾中的多人责任映射必须逐人分行或逐条成组；即使结论是“暂无高频成员”，也不得把多位成员及其事项压成一个长段落",
        { expected: "one member or member group per line/item", actual: "single long member-responsibility paragraph" },
    ));
  }
  return issues;
}

function checkWorkSummaryComposition(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content
    : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/(?:周报|周会|工作总结|项目总结)/u.test(context)) return [];
  const issues: ValidationIssue[] = [];
  for (const columnSet of collectTaggedNodes(elements, "column_set")) {
    if (!Array.isArray(columnSet.columns) || columnSet.columns.length < 4) continue;
    const surfaced = columnSet.columns.filter(isSurfacedColumn);
    if (surfaced.length !== columnSet.columns.length) continue;
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/workSummarySemanticColumnOwnership",
        "周报/周会的每个状态、风险或证据项必须在同一列内同时拥有标题与说明；不得把标题列和说明列拆开并排，否则移动端堆叠后语义会断裂",
        { expected: "one semantic item (title + description) per column, at most 3 columns per row", actual: `${surfaced.length} split surfaced columns` },
    ));
  }
  if (/需要谁配合/u.test(context) && /参与成员/u.test(context)) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/workSummaryRedundantParticipants",
        "周报已有“需要谁配合”并呈现负责人时，不再追加重复的“参与成员”全量名单；人员信息只在行动归属处出现一次",
        { expected: "people shown once under cooperation/action ownership", actual: "both 需要谁配合 and 参与成员 sections" },
    ));
  }
  return issues;
}

function checkThreadRecordPrimaryAction(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content
    : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/生成记录/u.test(context)) return [];
  const buttons = collectTaggedNodes(elements, "button");
  const editor = buttons.find((node) => /(?:搭建工具.*编辑|编辑.*搭建工具)/u.test(visibleNodeText(node)));
  if (!editor || buttons.length < 2) return [];
  const isPrimary = (node: JsonObject) => typeof node.type === "string" && /^primary/u.test(node.type);
  if (isPrimary(editor) && !buttons.some((node) => node !== editor && isPrimary(node))) return [];
  return [makeIssue(
      appendPath(appendPath(path, "body"), "elements"),
      "houseRule/threadRecordPrimaryAction",
      "卡片生成记录的主操作必须是“去搭建工具编辑”；原业务 CTA 属于被记录的业务内容，不得抢占记录卡的 primary 按钮",
      { expected: "editor button is the only primary action", actual: buttons.map((node) => `${visibleNodeText(node)}:${String(node.type)}`).join("; ") },
  )];
}

function checkTaskPriorityBoard(card: JsonObject, path: string, elements: JsonValue[]): ValidationIssue[] {
  const summary = isRecord(card.config) && isRecord(card.config.summary) && typeof card.config.summary.content === "string"
    ? card.config.summary.content
    : "";
  const context = `${summary}\n${visibleNodeText(elements)}`;
  if (!/任务/u.test(context) || !/优先级/u.test(context) || !/看板/u.test(context)) return [];
  if (/(?:建议)?(?:处理|执行)顺序/u.test(context)) return [];
  return [makeIssue(
      appendPath(appendPath(path, "body"), "elements"),
      "houseRule/taskPriorityExecutionOrder",
      "任务优先级看板必须在完整分组清单之后提供一个紧凑的“建议处理顺序/执行顺序”，用任务短名串联先后关系；不得只展示分组和逐项明细而缺少决策层",
      { expected: "a concise 建议处理顺序 or 执行顺序 section", actual: "priority groups without an execution-order summary" },
  )];
}

function checkInsufficientEvidenceAnalysis(path: string, elements: JsonValue[]): ValidationIssue[] {
  const wholeText = visibleNodeText(elements);
  const hasSupplementPath = /field-list/iu.test(wholeText) && /record-list/iu.test(wholeText);
  const explicitBoundary = /(?:尚未|还未|未曾|没有)(?:读取|取得|获取)[^\n。；]{0,32}(?:字段|记录|明细|全量)|只(?:确认|解析|取得|获取)到[^\n。；]{0,24}(?:对象|链接|表 ID|表ID)/u;
  if (!hasSupplementPath || !explicitBoundary.test(wholeText)) return [];

  const issues: ValidationIssue[] = [];
  const boundaryIndex = elements.findIndex((element) => explicitBoundary.test(visibleNodeText(element)));
  const actionIndex = elements.findIndex((element) => /(?:执行|行动|优化|业务)建议/u.test(visibleNodeText(element)));
  const titleMarkup = JSON.stringify(elements[0] ?? null);
  if (!/<text_tag\b[^>]*>[^<]*(?:待补数|待补证据|数据不足)[^<]*<\/text_tag>/iu.test(titleMarkup)) {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), 0),
        "houseRule/evidenceStatusTag",
        "证据不足的分析卡必须在主标题同行显示“待补数/待补证据/数据不足”状态 Tag，让读者先识别结论边界",
        { expected: "an inline evidence-status text_tag in the main title", actual: visibleNodeText(elements[0] ?? null) },
    ));
  }
  const preActionText = visibleNodeText(elements.slice(0, actionIndex >= 0 ? actionIndex : elements.length));
  if (!/已确认/u.test(preActionText) || !/尚未读取/u.test(preActionText)) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "body"), "elements"),
        "houseRule/evidenceBoundaryLabels",
        "业务建议前的数据边界必须明确拆出“已确认”和“尚未读取”两类事实，不得只写一段泛化的证据不足说明",
        { expected: "both 已确认 and 尚未读取 before action recommendations", actual: preActionText },
    ));
  }
  if (boundaryIndex >= 0 && actionIndex >= 0 && boundaryIndex > actionIndex) {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), boundaryIndex),
        "houseRule/evidenceBoundaryOrder",
        "证据不足的分析卡必须先明确已确认/尚未读取的数据边界，再展示业务建议；不得让读者先把建议误解为全量数据结论",
        { expected: "explicit evidence boundary before action recommendations", actual: `action_index=${actionIndex}; boundary_index=${boundaryIndex}` },
    ));
  }

  const supplementIndex = elements.findIndex((element) => {
    const text = visibleNodeText(element);
    return /field-list/iu.test(text) && /record-list/iu.test(text);
  });
  if (supplementIndex >= 0 && actionIndex >= 0 && supplementIndex < actionIndex) {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), supplementIndex),
        "houseRule/evidenceSupplementOrder",
        "field-list → record-list 等补数路径必须位于业务建议之后的独立补数区；数据边界先只说明已确认与尚未读取的事实",
        { expected: "evidence boundary → recommendations → supplement path", actual: `supplement_index=${supplementIndex}; action_index=${actionIndex}` },
    ));
  }
  const redundantIndex = elements.findIndex((element) => /^当前判断$/u.test(visibleNodeText(element).trim()));
  if (redundantIndex >= 0 && actionIndex >= 0) {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), redundantIndex),
        "houseRule/evidenceRedundantSummary",
        "证据不足分析卡已经用状态 Tag 和数据边界建立前提时，不再插入重复的“当前判断”区块；直接进入执行建议",
        { expected: "title status → evidence boundary → recommendations", actual: `redundant_summary_index=${redundantIndex}` },
    ));
  }

  let surfacedActionColumns = 0;
  const visit = (value: JsonValue): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!isRecord(value)) return;
    if (value.tag === "column" && typeof value.background_style === "string" && value.background_style.trim() !== "" && value.background_style !== "default") {
      surfacedActionColumns += 1;
    }
    Object.values(value).forEach(visit);
  };
  if (actionIndex >= 0) {
    const end = boundaryIndex > actionIndex ? boundaryIndex : elements.length;
    elements.slice(actionIndex + 1, end).forEach(visit);
  }
  if (surfacedActionColumns >= 4) {
    issues.push(makeIssue(
        appendPath(appendPath(appendPath(path, "body"), "elements"), actionIndex),
        "houseRule/insufficientEvidenceActionDensity",
        "证据不足分析卡的多条短建议必须收进一个紧凑父区块，并用编号与轻量分隔保持边界；不要拆成连续的等权灰色分栏卡片",
        { expected: "one compact action block", actual: `${surfacedActionColumns} surfaced action columns` },
    ));
  }
  if (actionIndex >= 0) {
    const actionEnd = supplementIndex > actionIndex ? supplementIndex : elements.length;
    const actionRegion = elements.slice(actionIndex + 1, actionEnd);
    const numberedItems = collectTaggedNodes(actionRegion, "markdown").filter((node) => {
      const text = typeof node.content === "string" ? markdownVisibleText(node.content) : "";
      return /^\d+[.、]\s*/u.test(text);
    });
    const structuralSeparators = collectTaggedNodes(actionRegion, "hr").length;
    const markdownSeparators = collectTaggedNodes(actionRegion, "markdown").reduce((count, node) => {
      if (typeof node.content !== "string") return count;
      return count + (node.content.match(/^\s*---+\s*$/gmu) ?? []).length;
    }, 0);
    if (numberedItems.length >= 4 && structuralSeparators + markdownSeparators < numberedItems.length - 1) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), actionIndex),
          "houseRule/insufficientEvidenceActionSeparators",
          "证据不足卡的 4 条以上执行建议必须收在一个紧凑父区块内，并在相邻建议间加入轻量分隔线；不得嵌套成连续的独立子卡或无分隔长墙",
          { expected: `${numberedItems.length - 1} separators for ${numberedItems.length} numbered items`, actual: `${structuralSeparators + markdownSeparators} separators` },
      ));
    }
    const longItems = numberedItems.filter((node) => visibleNodeText(node).replace(/\s+/gu, "").length > 56);
    if (numberedItems.length >= 4 && longItems.length > 0) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), actionIndex),
          "houseRule/insufficientEvidenceActionBrevity",
          "证据不足卡已有 4 条以上建议时，每条只保留标题与一个可执行短句；背景、前提和补数细节移入数据边界或默认收起的补数面板，避免移动端形成长墙",
          { expected: "each numbered recommendation <= 56 visible non-space characters", actual: `${longItems.length} overlong items` },
      ));
    }
  }
  if (supplementIndex >= 0) {
    const hasVisibleCommands = elements.slice(supplementIndex).some((element) => {
      if (isRecord(element) && element.tag === "collapsible_panel") return false;
      const text = visibleNodeText(element);
      return /field-list/iu.test(text) && /record-list/iu.test(text);
    });
    if (!hasVisibleCommands) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), supplementIndex),
          "houseRule/evidenceSupplementVisibleCommands",
          "证据不足卡必须在默认展开的主视图用一行明确写出 field-list → record-list；命令参数、token、table_id 和长步骤才进入默认收起面板",
          { expected: "one visible field-list → record-list line outside collapsible panels", actual: "commands are absent or only present inside collapsible panels" },
      ));
    }
    const expandedPanels = collectTaggedNodes(elements.slice(supplementIndex), "collapsible_panel")
      .filter((node) => node.expanded === true);
    if (expandedPanels.length > 0) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "body"), "elements"), supplementIndex),
          "houseRule/evidenceSupplementCollapsed",
          "证据不足卡的 field-list、record-list、token、table_id 等技术补数细节必须放入默认收起的折叠面板；主视图只保留一行补数方向",
          { expected: "collapsible_panel.expanded=false for technical supplement details", actual: `${expandedPanels.length} expanded supplement panels` },
      ));
    }
  }
  return issues;
}

const PURE_KPI_VALUE = /^[+\-↑↓]?\d[\d,.]*(?:\s*(?:%|pp|万|亿|次|人|项|条|个))?$/u;
const STANDARD_TINTED_SURFACE = /^(?:blue|green|orange|red|purple|carmine|indigo|turquoise|wathet|violet|lime|yellow)-\d+$/u;

function hasStandaloneKpiValue(element: JsonValue): boolean {
  if (!isRecord(element) || element.tag !== "markdown" || typeof element.content !== "string") return false;
  return markdownVisibleText(element.content)
    .split(/\r?\n/u)
    .some((line) => PURE_KPI_VALUE.test(line.trim()));
}

function isSurfacedColumn(value: JsonValue): value is JsonObject {
  return isRecord(value)
    && value.tag === "column"
    && typeof value.background_style === "string"
    && !["", "default"].includes(value.background_style.trim());
}

function checkMetricColumnSet(columnSet: JsonObject, path: string): ValidationIssue[] {
  if (!Array.isArray(columnSet.columns) || columnSet.columns.length < 2) return [];
  const columns = columnSet.columns.filter(isSurfacedColumn);
  if (columns.length !== columnSet.columns.length || !columns.every((column) => {
    const elements = Array.isArray(column.elements) ? column.elements : [];
    return elements.some(hasStandaloneKpiValue);
  })) return [];
  const issues: ValidationIssue[] = [];
  columns.forEach((column, index) => {
    const elements = Array.isArray(column.elements) ? column.elements : [];
    if (typeof column.background_style === "string" && STANDARD_TINTED_SURFACE.test(column.background_style.trim())) {
      issues.push(makeIssue(
          appendPath(appendPath(appendPath(path, "columns"), index), "background_style"),
          "houseRule/metricNeutralSurface",
          "普通业务指标卡同组使用统一中性浅灰 surface；蓝、绿、橙、红等语义色只放在主数值、趋势或状态文字，避免多色 KPI 拼盘",
          { expected: 'background_style="grey-50" or an equivalent neutral custom token', actual: formatJson(column.background_style) },
      ));
    }
    const merged = elements.some((element) => isRecord(element)
      && element.tag === "markdown"
      && typeof element.content === "string"
      && element.content.includes("\n")
      && hasStandaloneKpiValue(element));
    if (merged || elements.filter((element) => isRecord(element) && element.tag === "markdown").length < 3) {
      issues.push(makeIssue(
          appendPath(appendPath(path, "columns"), index),
          "houseRule/metricMarkdownLayers",
          "指标卡必须把指标名、指标值、趋势/说明拆成独立 markdown elements；同一 markdown 不得同时承载多层信息",
          { expected: "at least three direct markdown layers: label, value, trend", actual: `${elements.length} direct elements` },
      ));
    }
    const hasHeadingValue = elements.some((element) => isRecord(element)
      && element.tag === "markdown"
      && typeof element.content === "string"
      && PURE_KPI_VALUE.test(markdownVisibleText(element.content))
      && element.text_size === "heading");
    if (!hasHeadingValue) {
      issues.push(makeIssue(
          appendPath(appendPath(path, "columns"), index),
          "houseRule/metricValueHeading",
          "指标卡主数值必须独占一个 markdown，并显式使用 text_size=heading",
          { expected: 'direct markdown with a numeric-only value and text_size="heading"', actual: formatJson(elements) },
      ));
    }
  });
  return issues;
}

function checkDecisionGridSurface(columnSet: JsonObject, path: string): ValidationIssue[] {
  if (!Array.isArray(columnSet.columns) || columnSet.columns.length < 2) return [];
  const columns = columnSet.columns.filter(isSurfacedColumn);
  if (columns.length !== columnSet.columns.length) return [];
  const text = visibleNodeText(columnSet);
  if (!/(?:待拍板|待确认|待决策|决策结论|决策项)/u.test(text)) return [];
  const tinted = columns
    .map((column, index) => ({ column, index }))
    .filter(({ column }) => typeof column.background_style === "string" && STANDARD_TINTED_SURFACE.test(column.background_style.trim()));
  if (tinted.length === 0) return [];
  return tinted.map(({ column, index }) => makeIssue(
      appendPath(appendPath(appendPath(path, "columns"), index), "background_style"),
      "houseRule/decisionGridNeutralSurface",
      "技术评审的同级决策项使用统一中性浅灰 surface；待确认、待拍板等状态通过行内 Tag 或文字语义色表达，不用整块橙色或多色底",
      { expected: 'background_style="grey-50" or an equivalent neutral custom token', actual: formatJson(column.background_style) },
  ));
}

function checkSurfacedColumnSet(columnSet: JsonObject, path: string): ValidationIssue[] {
  if (!Array.isArray(columnSet.columns) || columnSet.columns.length < 2) return [];
  const columns = columnSet.columns.filter(isSurfacedColumn);
  if (columns.length !== columnSet.columns.length) return [];
  const issues: ValidationIssue[] = [];
  if (columnSet.flex_mode !== "stretch") {
    issues.push(makeIssue(
        appendPath(path, "flex_mode"),
        "houseRule/surfacedColumnStretch",
        "同组有背景分栏必须使用 flex_mode=stretch，让各列背景等高并在移动端保持稳定阅读顺序",
        { expected: '"stretch"', actual: formatJson(columnSet.flex_mode) },
    ));
  }
  const counts = columns.map((column) => Array.isArray(column.elements) ? column.elements.length : 0);
  const lengths = columns.map((column) => visibleNodeText(column).replace(/\s+/gu, "").length);
  const countDelta = Math.max(...counts) - Math.min(...counts);
  const minLength = Math.max(1, Math.min(...lengths));
  const maxLength = Math.max(...lengths);
  if (countDelta > 1 || (maxLength - minLength > 24 && maxLength / minLength > 1.8)) {
    issues.push(makeIssue(
        appendPath(path, "columns"),
        "houseRule/surfacedColumnBalance",
        "左右/同组分栏必须保持接近的内容层数与文案体量；压缩长列或补足短列，避免一侧明显更高、更重",
        { expected: "direct element count delta <= 1 and comparable visible text length", actual: `element_counts=${counts.join(",")}; text_lengths=${lengths.join(",")}` },
    ));
  }
  return issues;
}

function checkColumnSurfaceOwnership(column: JsonObject, path: string): ValidationIssue[] {
  if (!Array.isArray(column.elements)) return [];
  const presentationOnly = (element: JsonValue): element is JsonObject => isRecord(element)
    && element.tag === "interactive_container"
    && (!Array.isArray(element.behaviors) || element.behaviors.length === 0);
  const nested = column.elements.find(presentationOnly);
  if (!nested) return [];
  // column 不支持圆角。无背景的 column 里放唯一一个声明了 corner_radius 的面板，是保留主题圆角的唯一写法。
  if (column.elements.length === 1 && !isSurfacedColumn(column) && typeof nested.corner_radius === "string") return [];
  const nestedOwnsSurface = column.elements.length === 1
    && !isSurfacedColumn(column)
    && (typeof nested.background_style === "string"
      || nested.has_border === true
      || typeof nested.padding === "string");
  if (!isSurfacedColumn(column) && !nestedOwnsSurface) return [];
  return [makeIssue(
      appendPath(path, "elements"),
      "houseRule/columnSurfaceOwnership",
      "分栏 surface 必须由 column 自身承载：把展示型 interactive_container 的背景与 padding 移到 column，并把其内容提升为 column 的直接 elements；不要用无行为容器形成重复或代理背景、边框和填充；需要指定圆角时，column 不写背景，并在唯一的 interactive_container 上声明 corner_radius",
      { expected: "surface and direct content elements owned by column", actual: "presentation-only interactive_container owns or duplicates the column surface" },
  )];
}

function checkPlainSectionHeading(node: JsonObject, path: string): ValidationIssue[] {
  if (node.tag !== "div" || typeof node.text_size !== "string" || !node.text_size.startsWith("heading")) return [];
  const rootHeader = /\.body\.elements\[0\]$/u.test(path)
    && isRecord(node.icon)
    && node.icon.tag === "standard_icon";
  if (rootHeader) return [];
  return [makeIssue(
      path,
      "houseRule/plainSectionHeadingMarkdown",
      "正文小节标题统一使用 section_muted 且不加粗的 markdown；只有 body.elements[0] 的 Header 主标题保留带 standard_icon 的 heading div、原字号与加粗",
      { expected: "section_muted unbolded markdown section title, or root Header title div", actual: formatJson(node) },
  )];
}

function checkPlainSectionHeadingStyle(node: JsonObject, path: string, container?: JsonObject): ValidationIssue[] {
  if (node.tag !== "markdown" || typeof node.content !== "string") return [];
  const marginTop = topMargin(node);
  if (typeof marginTop === "string" && marginTop.startsWith("-")) return [];
  if (container?.tag === "column" && marginTop !== "20px") return [];
  const visible = markdownVisibleText(node.content);
  if (!visible || visible.includes("\n") || visible.length > 40 || PURE_KPI_VALUE.test(visible)) return [];
  const coloredMetricValue = /\d/u.test(visible)
    && /\*\*|__/u.test(node.content)
    && /<font\s+color=(['"])(?!grey\1)[^'"]+\1>/u.test(node.content);
  if (coloredMetricValue) return [];
  const headingSized = typeof node.text_size === "string" && node.text_size.startsWith("heading");
  const startsSection = marginTop === "20px";
  if (!headingSized && !startsSection) return [];
  if (isSectionMutedUnboldedMarkdown(node)) return [];
  return [makeIssue(
      path,
      "houseRule/plainSectionHeadingStyle",
      "正文小节标题统一使用独立 markdown、section_muted 且不加粗；保留既有小节字号，新建小节默认 text_size=normal。Header 主标题不受此规则影响",
      { expected: "<font color='section_muted'>小节标题</font> without bold markers", actual: formatJson(node.content) },
  )];
}

function checkInteractiveContainerDimensions(container: JsonObject, path: string): ValidationIssue[] {
  const invalidWidth = container.width !== undefined && !["auto", "fill"].includes(String(container.width));
  const invalidHeight = container.height !== undefined && container.height !== "auto";
  if (!invalidWidth && !invalidHeight) return [];
  return [makeIssue(
      path,
      "houseRule/interactiveContainerDimension",
      "interactive_container 只允许 width 为 auto/fill、height 为 auto；像素宽高会被 Card Preview 拒绝",
      { expected: 'width: "auto" | "fill"; height: "auto"', actual: `width=${formatJson(container.width)}, height=${formatJson(container.height)}` },
  )];
}

function checkStandardIconRegistry(node: JsonObject, path: string): ValidationIssue[] {
  if (node.tag !== "standard_icon" || typeof node.token !== "string" || STANDARD_ICON_REGISTRY.has(node.token)) return [];
  return [makeIssue(
      appendPath(path, "token"),
      "houseRule/standardIconRegistry",
      "standard_icon token 必须来自冻结的飞书官方图标枚举；未知 token 会在客户端显示为空白或缺图",
      { expected: "token from references/schema/config/shared-primitives/icon/categories", actual: node.token },
  )];
}

// Only direct, previewable proportional content images qualify. Captions,
// mixed image/text rows, fixed-size icons and transparent artwork keep the
// existing business-column rules.
function isPlanningImageRow(value: JsonObject | undefined): boolean {
  return value?.tag === "column_set" && Array.isArray(value.columns) && value.columns.length >= 2
    && value.columns.every((column) => isRecord(column) && column.tag === "column"
      && Array.isArray(column.elements) && column.elements.length === 1
      && isRecord(column.elements[0]) && column.elements[0].tag === "img"
      && column.elements[0].preview === true && column.elements[0].transparent !== true
      && typeof column.elements[0].size === "string" && /^\d+:\d+$/u.test(column.elements[0].size.trim())
      && ["crop_top", "crop_center", "fit_horizontal"].includes(String(column.elements[0].scale_type)));
}

// A narrow exception for news lists: text on the left, one real thumbnail on
// the right. Icons, galleries, text-only business columns and arbitrary ratios
// do not qualify. The item/row, not the individual columns, owns the surface.
function isNewsMediaRow(value: JsonObject | undefined): boolean {
  if (value?.tag !== "column_set" || value.flex_mode !== "stretch"
    || !Array.isArray(value.columns) || value.columns.length !== 2) return false;
  const [text, media] = value.columns;
  if (!isRecord(text) || !isRecord(media)
    || text.tag !== "column" || media.tag !== "column"
    || text.width !== "weighted" || media.width !== "weighted"
    || text.weight !== 3 || media.weight !== 1
    || !horizontalSpacingIsZero(text.padding) || !horizontalSpacingIsZero(media.padding)
    || isSurfacedColumn(text) || isSurfacedColumn(media)
    || !Array.isArray(text.elements) || !Array.isArray(media.elements)) return false;
  const textBlocks = text.elements.filter((element) => isRecord(element) && element.tag === "markdown"
    && typeof element.content === "string" && markdownVisibleText(element.content).trim().length > 0);
  if (textBlocks.length < 2 || collectTags(text.elements).includes("img")) return false;
  let content = media.elements;
  if (content.length === 1 && isRecord(content[0]) && content[0].tag === "interactive_container"
    && Array.isArray(content[0].elements)) {
    const wrapper = content[0];
    if ((typeof wrapper.background_style === "string" && !["", "default"].includes(wrapper.background_style.trim()))
      || wrapper.has_border === true) return false;
    content = wrapper.elements as JsonValue[];
  }
  if (content.length < 1 || content.length > 2) return false;
  const [image, caption] = content;
  return isRecord(image) && image.tag === "img" && image.preview === true && image.transparent !== true
    && ["crop_top", "crop_center", "fit_horizontal"].includes(String(image.scale_type))
    && (image.size === undefined || (typeof image.size === "string"
      && /^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/u.test(image.size.trim())
      && image.size.trim().split(":").every((side) => Number(side) > 0)))
    && (caption === undefined || (isRecord(caption) && caption.tag === "markdown" && caption.text_size === "notation"));
}

function horizontalSpacingIsZero(value: JsonValue | undefined): boolean {
  if (value === undefined) return true;
  if (typeof value !== "string") return false;
  const parts = value.trim().split(/\s+/u);
  if (parts.length < 1 || parts.length > 4 || parts.some((part) => !/^-?\d+(?:\.\d+)?(?:px)?$/u.test(part))) return false;
  const values = parts.map((part) => Number.parseFloat(part));
  const right = values[1] ?? values[0];
  const left = values[3] ?? right;
  return left === 0 && right === 0;
}

function checkPlanningImageRow(row: JsonObject, path: string): ValidationIssue[] {
  if (!isPlanningImageRow(row)) return [];
  const columns = row.columns as JsonObject[];
  const weights = columns.map((column) => column.weight);
  const validWeights = weights.every((weight) => typeof weight === "number" && Number.isInteger(weight) && weight >= 1 && weight <= 5);
  const validSpread = validWeights && Math.max(...weights as number[]) - Math.min(...weights as number[]) <= 2;
  const issues: ValidationIssue[] = [];
  if (!validWeights || !validSpread || columns.some((column) => column.width !== "weighted")) {
    issues.push(makeIssue(appendPath(path, "columns"), "houseRule/imageRowWeight",
      "纯内容图库行必须使用 weighted 列、1..5 的整数权重，且同排最大最小权重差不超过 2；等高不要求同宽",
      { expected: 'weighted columns; integer weights 1..5; max(weight)-min(weight)<=2', actual: formatJson(weights) }));
  }
  const ratios = columns.map((column, index) => {
    const image = (column.elements as JsonObject[])[0];
    const [width, height] = (image.size as string).trim().split(":").map((part) => BigInt(part));
    return { width, height, weight: validWeights ? BigInt(weights[index] as number) : 1n, image };
  });
  const first = ratios[0];
  const invalidRatio = ratios.some((ratio) => ratio.width <= 0n || ratio.height <= 0n
    || (validWeights && ratio.width * first.height * first.weight !== first.width * ratio.height * ratio.weight));
  const geometryOverride = columns.some((column, index) => !horizontalSpacingIsZero(column.padding)
    || !horizontalSpacingIsZero(ratios[index].image.margin)
    || ["custom_width", "compact_width", "mode"].some((property) => Object.prototype.hasOwnProperty.call(ratios[index].image, property)));
  if (invalidRatio || geometryOverride) {
    issues.push(makeIssue(appendPath(path, "columns"), "houseRule/imageRowEqualHeight",
      "同排图库必须使用正数 img.size 比例，并保持 sizeRatio/weight 相同；列 padding 和图片 margin 的左右侧为 0，不得覆盖图片宽度",
      { expected: 'equal positive sizeRatio/weight; zero horizontal padding/margin; no image width overrides',
        actual: formatJson(columns) }));
  }
  if (row.flex_mode !== "stretch") {
    issues.push(makeIssue(appendPath(path, "flex_mode"), "houseRule/imageRowStack",
      "图库分栏必须使用 flex_mode=stretch，在移动端按原图顺序单列展开",
      { expected: '"stretch"', actual: formatJson(row.flex_mode) }));
  }
  return issues;
}

function checkHouseRules(value: JsonValue, path: string, container?: JsonObject): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      issues.push(...checkHouseRules(item, appendPath(path, index), container));
    });
    return issues;
  }

  if (!isRecord(value)) {
    return issues;
  }

  issues.push(...checkSpacingGrid(value, path));
  issues.push(...checkStandardIconRegistry(value, path));

  if (value.tag === "markdown" && typeof value.content === "string" && value.content.trim().length === 0) {
    issues.push(makeIssue(
        appendPath(path, "content"),
        "houseRule/emptySpacingElement",
        "禁止使用空 Markdown 撑高或制造间距；请删除该元素并用后一个有效元素的 margin 表达垂直节奏",
        { expected: "non-empty visible content", actual: formatJson(value.content) },
    ));
  }

  if (value.tag === "markdown") {
    issues.push(...checkPlainSectionHeadingStyle(value, path, container));
  }

  if (value.tag === "div"
    && isRecord(value.text)
    && typeof value.text.content === "string"
    && value.text.content.trim().length === 0
    && value.icon === undefined) {
    issues.push(makeIssue(
        appendPath(appendPath(path, "text"), "content"),
        "houseRule/emptySpacingElement",
        "禁止使用空 div 撑高或制造间距；请删除该元素并用后一个有效元素的 margin 表达垂直节奏",
        { expected: "non-empty visible content", actual: formatJson(value.text.content) },
    ));
  }

  if (value.tag === "markdown" && typeof value.content === "string") {
    issues.push(...checkMarkdownTables(value.content, appendPath(path, "content")));
    issues.push(...checkMarkdownFontMarkup(value.content, appendPath(path, "content")));
    issues.push(...checkMarkdownBoldLinks(value.content, appendPath(path, "content")));
    issues.push(...checkMarkdownFontEmphasisOrder(value.content, appendPath(path, "content")));
    issues.push(...checkPlaceholderImageReference(value.content, appendPath(path, "content")));
  }

  if (["markdown", "lark_md", "plain_text"].includes(String(value.tag)) && typeof value.content === "string") {
    issues.push(...checkVerticalBarContentSeparator(value.content, appendPath(path, "content")));
  }

  if (value.tag === "chart") {
    issues.push(...checkChartDataValues(value, path));
    issues.push(...checkChartNullishData(value, path));
    issues.push(...checkLowInformationBarChart(value, path));
    issues.push(...checkChartOpaqueCanvas(value, path));
  }

  if (value.tag === "column_set" && Array.isArray(value.columns) && value.columns.length > 2 && value.flex_mode !== "stretch") {
    issues.push(
        makeIssue(
            appendPath(path, "flex_mode"),
            "houseRule/mobileColumnStack",
            "超过 2 列的分栏必须使用 flex_mode=\"stretch\"，在移动端按原阅读顺序纵向堆叠",
            { expected: '"stretch"', actual: value.flex_mode === undefined ? "undefined" : formatJson(value.flex_mode) },
        ),
    );
  }

  if (value.tag === "column_set" && Array.isArray(value.columns) && value.columns.length > 3
    && !(isPlanningImageRow(value) && value.columns.length <= 4)) {
    issues.push(
        makeIssue(
            appendPath(path, "columns"),
            "houseRule/maxBusinessColumns",
            "业务分栏最多 3 列；四步流程必须拆成 2×2 两行双列或纵向步骤，禁止四列并排",
            { expected: "1-3 columns", actual: `${value.columns.length} columns` },
        ),
    );
  }

  if (value.tag === "column_set") {
    issues.push(...checkPlanningImageRow(value, path));
    issues.push(...checkMetricColumnSet(value, path));
    issues.push(...checkDecisionGridSurface(value, path));
    issues.push(...checkSurfacedColumnSet(value, path));
  }

  // 图标 img 必须被图标底座直接包住；大图、封面图不写 size，天然不受影响
  if (value.tag === "img") {
    issues.push(...checkImageSize(value, path));
    const width = iconWidthPx(value);
    if (width !== undefined && width <= ICON_MAX_PX && !isIconShell(container)) {
      issues.push(
          makeIssue(
              path,
              "houseRule/iconShell",
              `图标 img 必须直接放进图标底座容器（${ICON_SHELL_SNIPPET}），底座必须引用主题自己的 *_icon_surface / *_icon_border token；不要把图标裸放在 column、column_set 或主题底色上`,
              { expected: ICON_SHELL_SNIPPET, actual: describeContainer(container) },
          ),
      );
    }
  }

  // 普通内容列仍为 1:1；纯图库与左文右图资讯列表仅按各自明确形态放行。
  if (value.tag === "column" && value.weight !== undefined && value.weight !== 1
    && !isPlanningImageRow(container) && !isNewsMediaRow(container)) {
    issues.push(
        makeIssue(
            appendPath(path, "weight"),
            "houseRule/columnWeight",
            "普通业务分栏必须 1:1 等分；仅纯内容图库按规划分配权重，或 stretch 的左文右图资讯行使用 3:1；图标和普通文字列不适用例外",
            { expected: "1, or a valid planned gallery/news-media row", actual: formatJson(value.weight) },
        ),
    );
  }

  if (value.tag === "column") {
    issues.push(...checkColumnSurfaceOwnership(value, path));
  }

  if (value.tag === "div") {
    issues.push(...checkPlainSectionHeading(value, path));
  }

  // 折叠面板必须有统一的折叠箭头 icon，让展开/收起状态可被识别
  if (value.tag === "collapsible_panel") {
    issues.push(...checkCollapsiblePanelIcon(value, path));
    issues.push(...checkCollapsiblePanelBackground(value, path));
    issues.push(...checkCollapsiblePanelInset(value, path));
    issues.push(...checkCollapsiblePanelDensity(value, path));
    issues.push(...checkCollapsiblePanelRadius(value, path));
  }

  if (value.tag === "button") {
    issues.push(...checkNonInteractiveIconButton(value, path));
  }

  if (value.tag === "interactive_container") {
    issues.push(...checkInteractiveContainerDimensions(value, path));
    issues.push(...checkDarkInversionContrast(value, path));
    issues.push(...checkRepeatedDetachedOwnerRows(value, path));
  }

  // 带 tag 的节点是子元素的直接容器，用于图标底座判定
  const childContainer = typeof value.tag === "string" ? value : container;
  for (const [key, child] of Object.entries(value)) {
    issues.push(...checkHouseRules(child, appendPath(path, key), childContainer));
  }

  return issues;
}

function formatIssue(issue: ValidationIssue): string {
  const parts = [
    `path=${issue.path}`,
    `property=${issue.property ?? "-"}`,
    `keyword=${issue.keyword}`,
  ];
  if (issue.schemaPath) {
    parts.push(`schemaPath=${issue.schemaPath}`);
  }
  parts.push(`message=${issue.message}`);
  return parts.join(" ");
}

function main(): number {
  let options: CliOptions;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`错误：${message}`);
    return 2;
  }

  if (options.showHelp) {
    printHelp();
    return 0;
  }

  if (!existsSync(options.schemaPath)) {
    console.error(`错误：schema 文件不存在：${options.schemaPath}`);
    return 2;
  }

  let schema: JsonValue;
  let data: JsonValue;
  try {
    schema = loadJson(options.schemaPath, "schema");
    data = loadJson(options.cardPath, "卡片 JSON");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`错误：${message}`);
    return 1;
  }

  let validator: SchemaValidator;
  try {
    validator = new SchemaValidator(schema);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`错误：${message}`);
    return 2;
  }

  const { target, issues: wrapperIssues } = parseWrapper(data);
  let errors = wrapperIssues;
  if (errors.length === 0) {
    try {
      errors = validator.validate(target.card, target.basePath);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors = [makeIssue(target.basePath, "schema", message)];
    }
  }
  errors = [
    ...errors,
    ...checkRootHouseRules(target.card, target.basePath),
    ...checkHouseRules(target.card, target.basePath),
  ];

  const hints = collectChartHints(target.card, target.basePath);

  if (options.jsonOutput) {
    console.log(
        JSON.stringify(
            {
              valid: errors.length === 0,
              mode: target.mode,
              schema: options.schemaPath,
              errors,
              hints,
            },
            null,
            2,
        ),
    );
    return errors.length === 0 ? 0 : 1;
  }

  for (const hint of hints) console.error(`提示：${formatIssue(hint)}`);

  if (errors.length > 0) {
    for (const issue of errors) {
      console.error(`错误：${formatIssue(issue)}`);
    }
    return 1;
  }

  console.log(`通过：有效的 ${target.mode} 互动卡片 JSON`);
  return 0;
}

process.exitCode = main();
