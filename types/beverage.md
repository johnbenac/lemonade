---
typeId: beverage
fields:
  fieldDefs:
    name:
      required: true
    priceUsd:
      required: true
    servingOz:
      required: false
    profile:
      required: false
    ingredients:
      required: false
    optionalAddIns:
      required: false
    base:
      required: false
    flags:
      required: false
    references:
      required: false
  composition:
    ingredient:
      typeId: ingredient
      required: true
---
A **beverage** is a menu item. Core enforces that every beverage links to at least one `[[ingredient:...]]`.
