// Lemonade Ingredient List Plugin (gdApiVersion: 1)
//
// Goal:
// - When viewing a `beverage:*` record, render an ingredient list by parsing wiki-links
//   in the beverage's recipe field.
//
// Core logic is a pure function: buildIngredientListMarkdown(...)

const DEFAULT_CONFIG = {
  beverageTypeId: "beverage",
  ingredientTypeId: "ingredient",

  beverageNameField: "name",

  recipeField: "recipe", // expected: array of strings

  ingredientNameField: "name",
  ingredientSupplierField: "defaultSupplier",
  ingredientAllergensField: "allergens",

  groupByIngredientPath: true,
  maxGroupDepth: 2,
};

function identity(rec) {
  return `${rec.typeId}:${rec.recordId}`;
}

function field(rec, key) {
  return rec?.fields?.[key];
}

const WIKI_LINK_RE = /\[\[([A-Za-z0-9][A-Za-z0-9_-]*):([A-Za-z0-9][A-Za-z0-9_-]*)\]\]/g;

function extractWikiLinks(text) {
  const out = [];
  if (typeof text !== "string") return out;
  let m;
  while ((m = WIKI_LINK_RE.exec(text)) !== null) {
    out.push({ typeId: m[1], recordId: m[2], raw: m[0] });
  }
  return out;
}

function normalizeRoleLabel(rawLine, linkIndex) {
  if (typeof rawLine !== "string") return "";
  const head = rawLine.slice(0, Math.max(0, linkIndex)).trim();
  // Strip trailing separators like ':' or '-' commonly used in recipes.
  return head.replace(/[\s:—-]+$/, "").trim();
}

function buildIngredientPath(ingredientRec, ingredientById, rootIdentity = "ingredient:ingredients", maxDepth = 2) {
  // Returns a string like "Citrus / Lemons" (up to maxDepth group nodes).
  const names = [];

  let cur = ingredientRec;
  let safety = 0;
  while (cur && safety++ < 50) {
    const p = cur.parent;
    if (!p) break;
    if (p === rootIdentity) break;
    const parentRec = ingredientById.get(p);
    if (!parentRec) break;

    // Only include group-ish nodes in the path (but it's okay if leaves are used as trunks).
    const nm = field(parentRec, "name") || parentRec.recordId;
    names.push(nm);
    cur = parentRec;
  }

  // We collected bottom-up. Reverse to get top-down.
  names.reverse();

  if (maxDepth && Number.isFinite(maxDepth) && maxDepth > 0) {
    return names.slice(0, maxDepth).join(" / ");
  }
  return names.join(" / ");
}

function dedupePreserveOrder(items, keyFn) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const k = keyFn(it);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
}

/**
 * Pure renderer.
 *
 * @param {object} args
 * @param {object} args.beverage - current beverage record
 * @param {Array<object>} args.ingredients - all ingredient records
 * @param {object} [args.config] - overrides for DEFAULT_CONFIG
 * @returns {string} Markdown
 */
export function buildIngredientListMarkdown({ beverage, ingredients, config = {} }) {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  if (!beverage || beverage.typeId !== cfg.beverageTypeId) {
    return `This view applies to \`${cfg.beverageTypeId}:*\` records.`;
  }

  const beverageName = field(beverage, cfg.beverageNameField) || identity(beverage);

  const ingredientById = new Map();
  for (const ing of ingredients) {
    if (!ing || ing.typeId !== cfg.ingredientTypeId) continue;
    ingredientById.set(identity(ing), ing);
  }

  const recipe = field(beverage, cfg.recipeField);
  const recipeLines = Array.isArray(recipe) ? recipe : [];

  const hits = [];
  for (const line of recipeLines) {
    if (typeof line !== "string") continue;
    // Scan for ingredient links, preserving order.
    let idx = 0;
    let match;
    WIKI_LINK_RE.lastIndex = 0;
    while ((match = WIKI_LINK_RE.exec(line)) !== null) {
      const typeId = match[1];
      const recordId = match[2];
      const start = match.index;
      if (typeId !== cfg.ingredientTypeId) continue;

      const role = normalizeRoleLabel(line, start);
      const ingIdentity = `${typeId}:${recordId}`;
      hits.push({
        role,
        ingredientIdentity: ingIdentity,
        rawLine: line,
        position: idx++,
      });
    }
  }

  const deduped = dedupePreserveOrder(hits, (h) => h.ingredientIdentity);

  const md = [];
  md.push(`# Ingredients: ${beverageName}`);
  md.push("");
  md.push(`For [[${identity(beverage)}]].`);

  if (!deduped.length) {
    md.push("");
    md.push("*(No ingredient links found in this beverage's recipe field.)*");
    return md.join("\n").trim() + "\n";
  }

  md.push("");
  md.push("## Recipe ingredients");

  for (const h of deduped) {
    const ingRec = ingredientById.get(h.ingredientIdentity);
    const ingName = ingRec ? field(ingRec, cfg.ingredientNameField) : null;

    const rolePrefix = h.role ? `${h.role}: ` : "";
    let line = `- ${rolePrefix}[[${h.ingredientIdentity}]]`;

    if (ingName) line += ` — ${ingName}`;

    if (ingRec) {
      const supplier = field(ingRec, cfg.ingredientSupplierField);
      const allergens = field(ingRec, cfg.ingredientAllergensField);

      if (supplier) line += `\n  - Supplier: ${supplier}`;
      if (typeof allergens === "string" && allergens.trim()) line += `\n  - Allergens: ${allergens.trim()}`;
    } else {
      line += "\n  - *(Unresolved ingredient record)*";
    }

    md.push(line);
  }

  if (cfg.groupByIngredientPath) {
    // Group by ingredient path under ingredient:ingredients.
    const groups = new Map();
    for (const h of deduped) {
      const ingRec = ingredientById.get(h.ingredientIdentity);
      const key = ingRec
        ? buildIngredientPath(ingRec, ingredientById, "ingredient:ingredients", cfg.maxGroupDepth)
        : "Unresolved";

      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(h);
    }

    md.push("");
    md.push("## Grouped");

    // Stable order: by appearance of first ingredient in each group.
    const orderedKeys = [...groups.keys()];

    for (const key of orderedKeys) {
      const title = key && key.trim() ? key : "Other";
      md.push("");
      md.push(`### ${title}`);

      for (const h of groups.get(key)) {
        const ingRec = ingredientById.get(h.ingredientIdentity);
        const ingName = ingRec ? field(ingRec, cfg.ingredientNameField) : null;
        const rolePrefix = h.role ? `${h.role}: ` : "";
        let line = `- ${rolePrefix}[[${h.ingredientIdentity}]]`;
        if (ingName) line += ` — ${ingName}`;
        md.push(line);
      }
    }
  }

  return md.join("\n").trim() + "\n";
}

/**
 * Convenience helper.
 * Expected ctx shape:
 * - ctx.record
 * - ctx.api.queryRecords({ typeId })
 */
export async function renderIngredientListMarkdown(ctx, config = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...(ctx?.pluginConfig ?? {}), ...config };

  const beverage = ctx?.record;
  if (!beverage) return "Ingredient list plugin: missing ctx.record.";

  const api = ctx?.api;
  if (!api?.queryRecords) {
    return "Ingredient list plugin: expected ctx.api.queryRecords({ typeId }). See plugins/lemonade_ingredient_list/ui.md.";
  }

  const ingredients = await api.queryRecords({ typeId: cfg.ingredientTypeId });
  return buildIngredientListMarkdown({ beverage, ingredients, config: cfg });
}

// Suggested default export shape.
// Your Graphdown runtime may use a different registration API — wire renderIngredientListMarkdown into it.
export default {
  pluginId: "lemonade_ingredient_list",
  gdApiVersion: 1,
  views: [
    {
      id: "lemonade_ingredient_list.ingredients",
      forType: "beverage",
      title: "Ingredient list",
      renderMarkdown: renderIngredientListMarkdown,
    },
  ],
};
