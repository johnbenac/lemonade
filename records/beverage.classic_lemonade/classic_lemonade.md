---
typeId: beverage
recordId: classic_lemonade
parent: menu:lemonades
fields:
  name: "Classic Lemonade"
  description: "Bright, classic lemonade with cane sugar."
  servesOz: 16
  priceCents: 400
  recipe:
    - "Water: [[ingredient:filtered_water]]"
    - "Lemon juice (Eureka): [[ingredient:eureka_lemon]]"
    - "Sweetener: [[ingredient:simple_syrup]]"
    - "Ice: [[ingredient:ice_cubes]]"
    - "Pinch (optional): [[ingredient:sea_salt]]"
  notes: "Base model drink. Variants point back to this via `base`."
---
A clean baseline lemonade.

Variant examples:
- [[beverage:meyer_lemonade]]
- [[beverage:honey_lemonade]]
- [[beverage:light_lemonade]]
