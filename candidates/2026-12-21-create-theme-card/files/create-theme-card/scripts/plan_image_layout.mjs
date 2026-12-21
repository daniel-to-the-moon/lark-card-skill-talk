#!/usr/bin/env node

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const STANDALONE_CROP_RATIOS = [0.5, 0.5625, 0.75, 0.8, 1, 1.25, 4 / 3, 1.5, 16 / 9, 2];
const EMBEDDED_LEFT_THUMB_RATIOS = [1, 3 / 4];
const EMBEDDED_TOP_THUMB_RATIOS = [16 / 9, 4 / 3, 1];
const SCORING = {
  multi_row_penalty: .15, multi_column_penalty: .08, excessive_partition_penalty: .25,
  portrait_grouping_bonus: .2, similarity_bonus: .15, compact_layout_bonus: .3,
  aspect_ratio_harmony_bonus: .12, ultra_wide_single_row_bonus: .25,
};

function parseArgs(argv) {
  const options = {
    input: undefined,
    output: undefined,
    elementsOnly: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--input") {
      const value = argv[index + 1];
      if (!value) throw new Error("missing value for --input");
      options.input = resolve(value);
      index += 1;
      continue;
    }
    if (arg === "--output") {
      const value = argv[index + 1];
      if (!value) throw new Error("missing value for --output");
      options.output = resolve(value);
      index += 1;
      continue;
    }
    if (arg === "--elements-only") {
      options.elementsOnly = true;
      continue;
    }
    throw new Error(`unknown argument: ${arg}`);
  }
  if (!options.input) {
    throw new Error("usage: node scripts/plan_image_layout.mjs --input images.json [--output layout.json] [--elements-only]");
  }
  return options;
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function classifyRatio(ratio) {
  if (ratio < 0.4) return "ultra_narrow";
  if (ratio < 0.6) return "narrow";
  if (ratio < 0.85) return "portrait";
  if (ratio <= 1.1) return "square";
  if (ratio < 1.4) return "landscape";
  if (ratio < 2) return "wide";
  if (ratio < 2.5) return "ultra_wide";
  return "extreme_wide";
}

function normalizeImages(payload) {
  const rawImages = Array.isArray(payload) ? payload : payload?.images;
  if (!Array.isArray(rawImages)) {
    throw new Error("input must be an array or an object with an images array");
  }
  if (rawImages.length < 1 || rawImages.length > 10) {
    throw new Error("image count must be between 1 and 10");
  }

  return rawImages.map((image, index) => {
    if (!isRecord(image)) {
      throw new Error(`images[${index}] must be an object`);
    }
    if (typeof image.img_key !== "string" || image.img_key.trim() === "") {
      throw new Error(`images[${index}].img_key is required`);
    }

    const width = Number(image.width);
    const height = Number(image.height);
    const ratio = Number(image.ratio ?? image.aspect_ratio ?? (width > 0 && height > 0 ? width / height : undefined));
    if (!Number.isFinite(ratio) || ratio <= 0) {
      throw new Error(`images[${index}] needs a positive ratio or width/height`);
    }

    const alt = typeof image.alt === "string" && image.alt.trim() ? image.alt.trim() : `图片 ${index + 1}`;
    const title = typeof image.title === "string" && image.title.trim() ? image.title.trim() : undefined;
    const subtitle = typeof image.subtitle === "string" && image.subtitle.trim() ? image.subtitle.trim() : undefined;
    const description = typeof image.description === "string" && image.description.trim() ? image.description.trim() : undefined;
    const contentType =
      typeof image.content_type === "string" && image.content_type.trim() ? image.content_type.trim().toLowerCase() : undefined;
    const protectedRegions = image.protected_regions ?? [];
    if (!Array.isArray(protectedRegions) || protectedRegions.some((region) =>
      !isRecord(region) || ![region.x, region.y, region.width, region.height].every(Number.isFinite)
      || region.x < 0 || region.y < 0 || region.width <= 0 || region.height <= 0
      || region.x + region.width > 1 || region.y + region.height > 1)) {
      throw new Error(`images[${index}].protected_regions must contain normalized rectangles inside [0,1]`);
    }
    return {
      img_key: image.img_key.trim(),
      width: Number.isFinite(width) && width > 0 ? width : undefined,
      height: Number.isFinite(height) && height > 0 ? height : undefined,
      ratio,
      type: classifyRatio(ratio),
      alt,
      title,
      subtitle,
      description,
      content_type: contentType,
      protected_regions: protectedRegions,
    };
  });
}

function ratioLoss(originalRatio, targetRatio) {
  if (targetRatio <= 0) return Number.POSITIVE_INFINITY;
  return 1 - Math.min(originalRatio / targetRatio, targetRatio / originalRatio);
}

function imageSizeForRatio(ratio, fixedHeight = 50) {
  // Use the actual serialized ratio for both scoring and rendering. The old
  // 50px rounding turned 3:4 into 38:50 and under-reported real crop loss.
  let best = { width: clamp(Math.round(ratio * fixedHeight), 1, 100), height: fixedHeight, error: Infinity };
  for (let height = 1; height <= 100; height += 1) {
    const width = clamp(Math.round(ratio * height), 1, 100);
    const error = Math.abs(width / height - ratio) / ratio;
    if (error < best.error - 1e-12) best = { width, height, error };
  }
  return `${best.width}:${best.height}`;
}

export function cropWindow(sourceRatio, targetRatio) {
  const width = Math.min(1, targetRatio / sourceRatio);
  const height = Math.min(1, sourceRatio / targetRatio);
  return { x: (1 - width) / 2, y: 0, width, height };
}

export function regionsVisible(regions, window) {
  return regions.every(region => region.x >= window.x - 1e-9 && region.y >= window.y - 1e-9
    && region.x + region.width <= window.x + window.width + 1e-9
    && region.y + region.height <= window.y + window.height + 1e-9);
}

function layoutOptions(payload) {
  const maxCrop = payload?.layout?.max_crop_fraction ?? 0.2;
  if (typeof maxCrop !== 'number' || !Number.isFinite(maxCrop) || maxCrop < 0 || maxCrop > 0.5) {
    throw new Error('layout.max_crop_fraction must be a number between 0 and 0.5');
  }
  return { max_crop_fraction: maxCrop };
}

function planColumn(image, imageIndex, requestedRatio, options, weight = 1, exactSize) {
  const size = exactSize ?? imageSizeForRatio(requestedRatio);
  const [w, h] = size.split(':').map(Number);
  const targetRatio = w / h;
  const visible = cropWindow(image.ratio, targetRatio);
  const retained = visible.width * visible.height;
  const crop = Math.max(0, 1 - retained);
  if (crop > options.max_crop_fraction + 1e-9 || !regionsVisible(image.protected_regions, visible)) return undefined;
  return {
    image_index: imageIndex, img_key: image.img_key, original_ratio: image.ratio,
    target_ratio: targetRatio, size, weight, crop_loss: ratioLoss(image.ratio, targetRatio),
    retained_fraction: retained, crop_fraction: crop, visible_region: visible,
    protected_regions: image.protected_regions,
    protected_regions_preserved: image.protected_regions.length ? true : null,
    alt: image.alt,
  };
}

function ratioLabel(ratio) {
  const known = new Map([
    [0.5, "1:2"],
    [0.5625, "9:16"],
    [0.75, "3:4"],
    [0.8, "4:5"],
    [1, "1:1"],
    [1.25, "5:4"],
    [4 / 3, "4:3"],
    [1.5, "3:2"],
    [16 / 9, "16:9"],
    [2, "2:1"],
  ]);
  for (const [knownRatio, label] of known.entries()) {
    if (Math.abs(ratio - knownRatio) < 0.0001) {
      return label;
    }
  }
  return imageSizeForRatio(ratio);
}

function nearestCropRatio(ratio, candidates) {
  return candidates
    .map((candidate) => ({ ratio: candidate, loss: ratioLoss(ratio, candidate) }))
    .sort((a, b) => a.loss - b.loss)[0].ratio;
}

function presentationRecommendation(images) {
  const hasListMetadata = images.some((image) => image.title || image.subtitle || image.description);
  const listContentTypes = new Set(["product", "consultation", "article", "record", "task", "list", "item"]);
  const listLikeType = images.some((image) => image.content_type && listContentTypes.has(image.content_type));
  const avgRatio = images.reduce((sum, image) => sum + image.ratio, 0) / images.length;
  const similarRatioPairs =
    images.length < 2
      ? 1
      : images.reduce((count, image, index) => {
          return (
            count +
            images
              .slice(index + 1)
              .filter((other) => Math.abs(image.ratio - other.ratio) / Math.max(image.ratio, other.ratio) < 0.18).length
          );
        }, 0);
  const pairCount = images.length * (images.length - 1) / 2;
  const similarity = pairCount > 0 ? similarRatioPairs / pairCount : 1;

  if ((hasListMetadata || listLikeType) && images.length >= 2) {
    if (avgRatio >= 1.15) {
      const standaloneMediaCropRatio = nearestCropRatio(avgRatio, STANDALONE_CROP_RATIOS);
      return {
        mode: "standalone_media_list",
        item_pattern: "top_image_bottom_text",
        image_container_scope: "standalone_media_item",
        crop_policy: "nearest_allowed_source_ratio",
        image_position: "top",
        crop_ratio: ratioLabel(standaloneMediaCropRatio),
        reason:
          "images include list-like metadata, but each image should occupy an independent row/card above text; choose the closest allowed source-ratio crop instead of forcing square left thumbnails",
      };
    }

    const listCropRatio = nearestCropRatio(avgRatio, EMBEDDED_LEFT_THUMB_RATIOS);
    const itemPattern = listCropRatio === 1 ? "left_image_right_text_square" : "left_image_right_text_portrait";
    return {
      mode: "media_list",
      item_pattern: itemPattern,
      image_container_scope: "embedded_media_item",
      crop_policy: "thumbnail_efficiency",
      image_position: "left",
      crop_ratio: listCropRatio === 1 ? "1:1" : "3:4",
      reason:
        "images include list-like metadata or content type; each image is embedded inside a text-bearing item, so a stable thumbnail crop is more efficient than a standalone image row",
    };
  }

  if (avgRatio >= 1.15 && images.length <= 6) {
    const cardCropRatio = nearestCropRatio(avgRatio, EMBEDDED_TOP_THUMB_RATIOS);
    return {
      mode: "top_image_card_grid",
      item_pattern: "top_image_bottom_text",
      image_container_scope: "embedded_media_item",
      crop_policy: "near_source_landscape_thumbnail",
      image_position: "top",
      crop_ratio: ratioLabel(cardCropRatio),
      reason: "landscape images can keep more detail in top-image cards than in narrow image-wall cells",
    };
  }

  return {
    mode: "image_wall",
    item_pattern: "image_only_grid",
    image_container_scope: "standalone_image_layout",
    crop_policy: "joint_weight_height_optimization",
    image_position: "grid",
    crop_ratio: "planner",
    reason:
      similarity >= 0.45
        ? "images have similar ratios and no list metadata; image wall is efficient"
        : "no list metadata is available; planner grid keeps source order and aligns rows",
  };
}

function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function exactSize(width, height) {
  const divisor = gcd(width, height);
  return `${width / divisor}:${height / divisor}`;
}

const weightCache = new Map();
function weightConfigurations(count) {
  if (weightCache.has(count)) return weightCache.get(count);
  const result = new Map();
  function visit(weights) {
    if (weights.length === count) {
      if (Math.max(...weights) - Math.min(...weights) > 2) return;
      const divisor = weights.reduce(gcd);
      const normalized = weights.map(w => w / divisor);
      result.set(normalized.join(','), normalized);
      return;
    }
    for (let weight = 1; weight <= 5; weight += 1) visit([...weights, weight]);
  }
  visit([]);
  weightCache.set(count, [...result.values()]);
  return weightCache.get(count);
}

function candidateBaseSizes(images, weights, options) {
  let lower = 0;
  let upper = Infinity;
  images.forEach((image, index) => {
    const base = image.ratio / weights[index];
    lower = Math.max(lower, base * (1 - options.max_crop_fraction));
    upper = Math.min(upper, base / (1 - options.max_crop_fraction));
    for (const region of image.protected_regions) {
      lower = Math.max(lower, base * (1 - 2 * region.x), base * (2 * (region.x + region.width) - 1));
      upper = Math.min(upper, base / (region.y + region.height));
    }
  });
  if (lower > upper + 1e-10) return [];
  const sizes = new Set();
  // Include feasible interval endpoints, not only common ratios: protected
  // text can leave a narrow valid interval that a fixed preset list misses.
  for (let height = 1; height <= 100; height += 1) {
    const low = Math.max(1, Math.ceil(lower * height - 1e-9));
    const high = Math.min(100, Math.floor(upper * height + 1e-9));
    if (low <= high) {
      sizes.add(exactSize(low, height));
      sizes.add(exactSize(high, height));
    }
  }
  for (const base of [...STANDALONE_CROP_RATIOS, ...images.map((image, index) => image.ratio / weights[index])]) {
    if (base >= lower - 1e-9 && base <= upper + 1e-9) sizes.add(imageSizeForRatio(base));
  }
  return [...sizes];
}

function rowSimilarityBonus(images) {
  if (images.length < 2) return 0;
  let bonus = 0;
  let pairs = 0;
  for (let left = 0; left < images.length; left += 1) {
    for (let right = left + 1; right < images.length; right += 1) {
      const diff = Math.abs(images[left].ratio - images[right].ratio) / Math.max(images[left].ratio, images[right].ratio);
      if (diff < 0.12) bonus += SCORING.similarity_bonus;
      if (images[left].type === images[right].type && ["portrait", "narrow", "ultra_narrow"].includes(images[left].type)) {
        bonus += SCORING.portrait_grouping_bonus;
      }
      pairs += 1;
    }
  }
  return pairs > 0 ? bonus / pairs : 0;
}

function rowHeight(row) {
  const weightSum = row.columns.reduce((sum, column) => sum + column.weight, 0);
  return row.columns[0].weight / (weightSum * row.columns[0].target_ratio);
}

function planRow(images, startIndex, options) {
  if (images.length === 1) {
    const image = images[0];
    const column = planColumn(image, startIndex, nearestCropRatio(image.ratio, STANDALONE_CROP_RATIOS), options)
      ?? planColumn(image, startIndex, image.ratio, options);
    if (!column) return undefined;
    return {
      kind: "single",
      weighted_crop_loss: column.crop_fraction,
      total_loss: column.crop_fraction - (image.ratio >= 21 / 9 ? SCORING.ultra_wide_single_row_bonus : 0),
      columns: [column],
    };
  }

  let best;
  for (const weights of weightConfigurations(images.length)) for (const baseSize of candidateBaseSizes(images, weights, options)) {
    const [width, height] = baseSize.split(':').map(Number);
    const columns = images.map((image, index) => planColumn(image, startIndex + index, width / height * weights[index], options,
      weights[index], exactSize(width * weights[index], height)));
    if (columns.some(column => !column)) continue;
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const baseLoss = columns.reduce((sum, column) => sum + column.crop_fraction * column.weight / totalWeight, 0);
    const rowRatio = width / height * totalWeight;
    const harmony = Math.max(...[1, 4 / 3, 16 / 9].map(r => Math.min(r / rowRatio, rowRatio / r)));
    const totalLoss = baseLoss - rowSimilarityBonus(images) - SCORING.aspect_ratio_harmony_bonus * harmony;
    if (!best || totalLoss < best.total_loss) {
      best = {
        kind: "columns",
        total_loss: totalLoss,
        base_ratio: width / height,
        weighted_crop_loss: baseLoss,
        columns,
      };
    }
  }
  return best;
}

function generatePartitions(count, maxColumns = 4) {
  const partitions = [];
  function visit(remaining, current) {
    if (remaining === 0) {
      partitions.push([...current]);
      return;
    }
    const max = Math.min(maxColumns, remaining);
    for (let size = max; size >= 1; size -= 1) {
      current.push(size);
      visit(remaining - size, current);
      current.pop();
    }
  }
  visit(count, []);
  return partitions;
}

function partitionPenalty(images, partition) {
  let penalty = (partition.length - 1) * SCORING.multi_row_penalty;
  penalty += Math.max(0, Math.max(...partition) - 2) * SCORING.multi_column_penalty;
  if (partition.length > images.length * .6) penalty += SCORING.excessive_partition_penalty;
  return penalty;
}

function planLayout(images, options) {
  let best;
  const rowCache = new Map();
  for (const partition of generatePartitions(images.length)) {
    let cursor = 0;
    const rows = [];
    let totalLoss = 0;
    for (const rowSize of partition) {
      const key = `${cursor}:${rowSize}`;
      if (!rowCache.has(key)) rowCache.set(key, planRow(images.slice(cursor, cursor + rowSize), cursor, options));
      const row = rowCache.get(key);
      if (!row) { totalLoss = Infinity; break; }
      rows.push(row);
      totalLoss += row.total_loss;
      cursor += rowSize;
    }
    totalLoss += partitionPenalty(images, partition);
    const normalizedHeight = rows.reduce((sum, row) => sum + rowHeight(row), 0);
    totalLoss -= SCORING.compact_layout_bonus / (1 + normalizedHeight);
    if (!best || totalLoss < best.total_loss) {
      best = {
        layout_type: partition.length === 1 ? "single_row" : "multi_row",
        partition,
        total_loss: totalLoss,
        rows,
      };
    }
  }
  if (!best || !Number.isFinite(best.total_loss)) throw new Error('no layout satisfies crop budget and protected regions');
  return best;
}

function imageElement(column) {
  return {
    tag: "img",
    img_key: column.img_key,
    alt: {
      tag: "plain_text",
      content: column.alt,
      text_align: "left",
    },
    preview: true,
    transparent: false,
    scale_type: "crop_top",
    size: column.size,
    corner_radius: "8px",
    margin: "0px 0px 0px 0px",
  };
}

function rowToElement(row, rowIndex) {
  if (row.columns.length === 1) {
    return imageElement(row.columns[0]);
  }
  return {
    tag: "column_set",
    background_style: "default",
    flex_mode: "stretch",
    horizontal_spacing: "8px",
    margin: rowIndex === 0 ? "0px 0px 0px 0px" : "8px 0px 0px 0px",
    columns: row.columns.map((column) => ({
      tag: "column",
      width: "weighted",
      weight: column.weight,
      elements: [imageElement(column)],
      padding: "0px 0px 0px 0px",
      vertical_spacing: "0px",
      horizontal_align: "left",
      vertical_align: "top",
    })),
  };
}

function buildOutput(images, layout, options) {
  const elements = layout.rows.map((row, index) => rowToElement(row, index));
  return {
    ok: true,
    source: "scripts/plan_image_layout.mjs",
    image_count: images.length,
    layout_contract: { equal_height_rows: true, weight_range: [1, 5], max_weight_difference: 2,
      height_model: 'constant_target_ratio_per_weight', max_crop_fraction: options.max_crop_fraction, scale_type: 'crop_top', preserve_source_order: true },
    scoring: SCORING,
    quality: {
      max_crop_fraction: Math.max(...layout.rows.flatMap(row => row.columns.map(column => column.crop_fraction))),
      protected_region_count: images.reduce((sum, image) => sum + image.protected_regions.length, 0),
      protected_regions_preserved: images.some(image => image.protected_regions.length) ? true : null,
      within_row_blank_fraction: 0,
      normalized_content_height: layout.rows.reduce((sum, row) => sum + rowHeight(row), 0),
    },
    presentation: presentationRecommendation(images),
    layout_type: layout.layout_type,
    partition: layout.partition,
    total_loss: Number(layout.total_loss.toFixed(6)),
    rows: layout.rows.map((row) => ({
      kind: row.kind,
      total_loss: Number(row.total_loss.toFixed(6)),
      weighted_crop_loss: row.weighted_crop_loss,
      columns: row.columns.map((column) => ({
        image_index: column.image_index,
        img_key: column.img_key,
        original_ratio: column.original_ratio,
        target_ratio: column.target_ratio,
        size: column.size,
        weight: column.weight,
        crop_loss: Number(column.crop_loss.toFixed(6)),
        crop_fraction: column.crop_fraction,
        retained_fraction: column.retained_fraction,
        visible_region: column.visible_region,
        protected_regions: column.protected_regions,
        protected_regions_preserved: column.protected_regions_preserved,
      })),
    })),
    elements,
    card_fragment: {
      body: {
        elements,
      },
    },
  };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const payload = JSON.parse(readFileSync(options.input, "utf8"));
  const images = normalizeImages(payload);
  const constraints = layoutOptions(payload);
  const layout = planLayout(images, constraints);
  const output = options.elementsOnly ? layout.rows.map((row, index) => rowToElement(row, index)) : buildOutput(images, layout, constraints);
  const serialized = `${JSON.stringify(output, null, 2)}\n`;
  if (options.output) {
    mkdirSync(dirname(options.output), { recursive: true });
    writeFileSync(options.output, serialized);
  } else {
    process.stdout.write(serialized);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exitCode = 1;
}
