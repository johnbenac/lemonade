---
pluginId: lemonade_menu
gdApiVersion: 1
entry: entry.js
files:
  - entry.js
  - ui.md

meta:
  name: "Lemonade Menu"
  description: "Render a menu (menu record) as a browsable list of beverages in its subtree."
  version: "0.1.0"

# Defaults that match lemonade-stand-dataset-v3.
config:
  menuTypeId: "menu"
  beverageTypeId: "beverage"

  menuNameField: "name"
  menuDescriptionField: "description"

  beverageNameField: "name"
  beverageDescriptionField: "description"
  beveragePriceField: "priceCents"
  beverageSizeField: "servesOz"

  includeSubmenus: true
  showDescription: true
  showPrice: true
  showSize: true
  sort: "name_asc"

requires: []
blocks: []
---
Open any `menu:*` record (for example `menu:beverages`) to see a rendered menu view.
