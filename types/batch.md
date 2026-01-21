---
typeId: batch
fields:
  fieldDefs:
    date:
      required: true
    servings:
      required: false
    notes:
      required: false
    beverage:
      required: false
    ingredients:
      required: false
  composition:
    beverage:
      typeId: beverage
      required: true
---
A **batch** is a production run (pitcher, dispenser, etc.). Core enforces it links to a `[[beverage:...]]`.
