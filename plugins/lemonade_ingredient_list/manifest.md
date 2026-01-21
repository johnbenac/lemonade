---
pluginId: lemonade_ingredient_list
gdApiVersion: 1
entry: entry.js
files:
  - entry.js
  - ui.md

meta:
  name: "Lemonade Ingredient List"
  description: "Render a beverage's ingredient list by parsing ingredient wiki-links from its recipe field."
  version: "0.1.0"

# Defaults that match lemonade-stand-dataset-v3.
config:
  beverageTypeId: "beverage"
  ingredientTypeId: "ingredient"

  beverageNameField: "name"

  recipeField: "recipe"

  ingredientNameField: "name"
  ingredientSupplierField: "defaultSupplier"
  ingredientAllergensField: "allergens"

  # If true, group ingredients by their path under ingredient:ingredients (e.g., Citrus / Lemons).
  groupByIngredientPath: true
  maxGroupDepth: 2

requires: []
blocks: []
---
Open any `beverage:*` record to see a computed ingredient list.
