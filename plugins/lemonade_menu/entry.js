// Lemonade Menu Plugin (gdApiVersion: 1)
//
// Goal:
// - When viewing a `menu:*` record, render all `beverage:*` records in that menu's subtree.
//
// This file keeps Graphdown-runtime assumptions light:
// - Core logic is a pure function: buildMenuMarkdown(...)
// - renderMenuMarkdown(ctx) is a thin helper that expects ctx.api.queryRecords(...)

const DEFAULT_CONFIG = {
  menuTypeId: "menu",
  beverageTypeId: "beverage",

  menuNameField: "name",
  menuDescriptionField: "description",

  beverageNameField: "name",
  beverageDescriptionField: "description",
  beveragePriceField: "priceCents",
  beverageSizeField: "servesOz",

  includeSubmenus: true,
  showDescription: true,
  showPrice: true,
  showSize: true,
  sort: "name_asc", // or "none"
};

function identity(rec) {
  return `${rec.typeId}:${rec.recordId}`;
}

function field(rec, key) {
  return rec?.fields?.[key];
}

function formatPriceCents(cents) {
  if (cents === null || cents === undefined) return "";
  const n = Number(cents);
  if (!Number.isFinite(n)) return "";
  // Always format as dollars with 2 decimals.
  const dollars = Math.floor(n / 100);
  const rem = Math.abs(n % 100);
  const rem2 = rem < 10 ? `0${rem}` : `${rem}`;
  return `$${dollars}.${rem2}`;
}

function compareStrings(a, b) {
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { sensitivity: "base" });
}

function sortByName(list, nameField) {
  return [...list].sort((a, b) => compareStrings(field(a, nameField), field(b, nameField)));
}

function buildChildIndex(records) {
  // parentIdentity -> [record]
  const byParent = new Map();
  for (const rec of records) {
    const p = rec?.parent;
    if (!p) continue;
    if (!byParent.has(p)) byParent.set(p, []);
    byParent.get(p).push(rec);
  }
  return byParent;
}

function collectDescendantMenuIds(rootMenuId, childMenusByParent) {
  // DFS with a visited set to be defensive.
  const out = new Set([rootMenuId]);
  const stack = [rootMenuId];
  while (stack.length) {
    const cur = stack.pop();
    const kids = childMenusByParent.get(cur) || [];
    for (const k of kids) {
      const kidId = identity(k);
      if (out.has(kidId)) continue;
      out.add(kidId);
      stack.push(kidId);
    }
  }
  return out;
}

function beverageLine(bev, config) {
  const name = field(bev, config.beverageNameField) || identity(bev);
  const link = `[[${identity(bev)}]]`;

  const parts = [link];

  if (config.showPrice) {
    const price = formatPriceCents(field(bev, config.beveragePriceField));
    if (price) parts.push(price);
  }

  if (config.showSize) {
    const oz = field(bev, config.beverageSizeField);
    if (oz !== null && oz !== undefined && oz !== "") parts.push(`${oz} oz`);
  }

  let line = `- ${parts.join(" — ")}`;

  if (config.showDescription) {
    const desc = field(bev, config.beverageDescriptionField);
    if (desc) line += `\n  - ${desc}`;
  }

  // Ensure the label is still discoverable even if the app doesn't render wiki-link labels.
  if (typeof name === "string" && name.trim()) {
    line += `\n  - Name: ${name}`;
  }

  return line;
}

function menuHeading(menuRec, depth, config) {
  const level = Math.max(1, Math.min(6, depth));
  const hashes = "#".repeat(level);
  const title = field(menuRec, config.menuNameField) || identity(menuRec);
  return `${hashes} ${title}`;
}

/**
 * Pure renderer.
 *
 * @param {object} args
 * @param {object} args.menu - current menu record
 * @param {Array<object>} args.menus - all menu records
 * @param {Array<object>} args.beverages - all beverage records
 * @param {object} [args.config] - overrides for DEFAULT_CONFIG
 * @returns {string} Markdown
 */
export function buildMenuMarkdown({ menu, menus, beverages, config = {} }) {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  if (!menu || menu.typeId !== cfg.menuTypeId) {
    return `This view applies to \`${cfg.menuTypeId}:*\` records.`;
  }

  const menuId = identity(menu);

  const childMenusByParent = buildChildIndex(menus.filter((m) => m.typeId === cfg.menuTypeId));
  const beveragesByParent = buildChildIndex(beverages.filter((b) => b.typeId === cfg.beverageTypeId));

  const allowedMenuIds = cfg.includeSubmenus
    ? collectDescendantMenuIds(menuId, childMenusByParent)
    : new Set([menuId]);

  const md = [];
  md.push(menuHeading(menu, 1, cfg));

  const desc = field(menu, cfg.menuDescriptionField);
  if (desc) md.push(desc);

  function renderMenuSection(menuRec, depth) {
    const curId = identity(menuRec);

    // Beverages directly under this menu
    const bevs = beveragesByParent.get(curId) || [];
    const bevsSorted = cfg.sort === "name_asc" ? sortByName(bevs, cfg.beverageNameField) : bevs;

    if (depth > 1) {
      md.push("");
      md.push(menuHeading(menuRec, depth, cfg));
      const d = field(menuRec, cfg.menuDescriptionField);
      if (d) md.push(d);
    }

    if (bevsSorted.length) {
      md.push("");
      md.push(`**Beverages (${bevsSorted.length})**`);
      for (const b of bevsSorted) md.push(beverageLine(b, cfg));
    } else if (depth === 1) {
      // root menu view
      md.push("");
      md.push("*(No beverages directly under this menu.)*");
    }

    // Submenus
    const kids = childMenusByParent.get(curId) || [];
    const kidsSorted = cfg.sort === "name_asc" ? sortByName(kids, cfg.menuNameField) : kids;
    for (const k of kidsSorted) {
      // If includeSubmenus is false, we never get here.
      renderMenuSection(k, depth + 1);
    }
  }

  renderMenuSection(menu, 1);

  // If we're rendering the root of a subtree, also include descendant-only beverages counts.
  if (cfg.includeSubmenus) {
    let total = 0;
    for (const [parentId, bevs] of beveragesByParent.entries()) {
      if (allowedMenuIds.has(parentId)) total += bevs.length;
    }
    md.push("");
    md.push(`---\n*Total beverages in this menu subtree: ${total}*`);
  }

  return md.join("\n").trim() + "\n";
}

/**
 * Convenience helper.
 * Expected ctx shape:
 * - ctx.record
 * - ctx.api.queryRecords({ typeId })
 */
export async function renderMenuMarkdown(ctx, config = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...(ctx?.pluginConfig ?? {}), ...config };

  const menu = ctx?.record;
  if (!menu) return "Menu plugin: missing ctx.record.";

  const api = ctx?.api;
  if (!api?.queryRecords) {
    return "Menu plugin: expected ctx.api.queryRecords({ typeId }). See plugins/lemonade_menu/ui.md.";
  }

  const [menus, beverages] = await Promise.all([
    api.queryRecords({ typeId: cfg.menuTypeId }),
    api.queryRecords({ typeId: cfg.beverageTypeId }),
  ]);

  return buildMenuMarkdown({ menu, menus, beverages, config: cfg });
}

// Suggested default export shape.
// Your Graphdown runtime may use a different registration API — wire renderMenuMarkdown into it.
export default {
  pluginId: "lemonade_menu",
  gdApiVersion: 1,
  views: [
    {
      id: "lemonade_menu.menu",
      forType: "menu",
      title: "Menu",
      renderMarkdown: renderMenuMarkdown,
    },
  ],
};
