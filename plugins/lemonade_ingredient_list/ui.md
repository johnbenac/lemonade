# Lemonade Ingredient List Plugin

This plugin is designed for the **lemonade-stand-dataset-v3** shape:

- Beverages store a recipe list under `fields.recipe`, where each element is a string.
- Ingredient relationships are represented as wiki-links inside those strings:
  - `[[ingredient:eureka_lemon]]`
  - `[[ingredient:simple_syrup]]`

## What it renders

When the current record is a `beverage:*`, the plugin renders:

- a deduplicated list of `[[ingredient:...]]` links found in the recipe
- optional grouping based on the ingredient hierarchy (parent pointers)
- optional supplier/allergen hints if present in the ingredient records

## Dataset assumptions (defaults)

- beverage type: `beverage`
- ingredient type: `ingredient`
- recipe field: `fields.recipe`
- ingredient display fields:
  - `fields.name`
  - `fields.defaultSupplier`
  - `fields.allergens`

## Runtime hookup

Graphdown runtimes vary. This plugin exports two things you can wire into whatever UI hook your app provides:

- `buildIngredientListMarkdown({ beverage, ingredients, config })` — pure function
- `renderIngredientListMarkdown(ctx)` — convenience helper that expects:
  - `ctx.record` = current record
  - `ctx.api.queryRecords({ typeId })` = returns all records for a type

The default export also includes a suggested `views[]` shape (`forType: 'beverage'`, `renderMarkdown`).
