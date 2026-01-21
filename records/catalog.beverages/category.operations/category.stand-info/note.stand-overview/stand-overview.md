---
typeId: note
recordId: stand-overview
parent: category:stand-info
fields:
  title: "Lemonade stand overview"
  tags: [ops, overview]
---
We run a simple stand with two organizing roots:

- [[catalog:beverages]] (menu + operations)
- [[catalog:ingredients]] (inputs + suppliers)

**How we keep it modular:**
- Beverages link to ingredients via `[[ingredient:...]]`.
- Variants link to base drinks via `[[beverage:...]]`.
- The hierarchy (`parent`) is for navigation; the links are for meaning.

If you’re ever unsure “where should this live,” ask:
- Is it an ingredient input? Put it under [[catalog:ingredients]].
- Is it a sellable drink, procedure, or equipment? Put it under [[catalog:beverages]].
