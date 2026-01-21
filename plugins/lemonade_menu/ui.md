# Lemonade Menu Plugin

This plugin is designed for the **lemonade-stand-dataset-v3** shape:

- `menu:*` records form a hierarchy via `parent`.
- `beverage:*` records live under menu sections via `parent: menu:<...>`.

## What it renders

When the current record is a `menu:*`, the plugin renders:

- beverages directly under that menu
- (optionally) beverages under descendant menus (submenu tree)

Each beverage line includes wiki-links (so you can click through) plus optional price/size/description.

## Dataset assumptions (defaults)

- menu type: `menu`
- beverage type: `beverage`
- beverage display fields:
  - `fields.name`
  - `fields.description`
  - `fields.priceCents`
  - `fields.servesOz`

If your dataset differs, change the plugin manifest `config:` defaults.

## Runtime hookup

Graphdown runtimes vary. This plugin exports two things you can wire into whatever UI hook your app provides:

- `buildMenuMarkdown({ menu, menus, beverages, config })` — pure function
- `renderMenuMarkdown(ctx)` — convenience helper that expects:
  - `ctx.record` = current record
  - `ctx.api.queryRecords({ typeId })` = returns all records for a type

The default export also includes a suggested `views[]` shape (`forType: 'menu'`, `renderMarkdown`).
