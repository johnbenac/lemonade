---
typeId: beverage
fields:
  fieldDefs:
    name:
      required: true
    description:
      required: false
    priceCents:
      required: false
    servesOz:
      required: false
    base:
      required: false
    recipe:
      required: false
    notes:
      required: false
  composition:
    ingredient:
      typeId: "ingredient"
      required: true
---
