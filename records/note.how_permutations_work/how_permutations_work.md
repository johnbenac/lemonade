---
typeId: note
recordId: how_permutations_work
parent: menu:beverages
fields:
  title: "How drink permutations are modeled"
---
We keep *one* canonical record for each ingredient (e.g. [[ingredient:eureka_lemon]], [[ingredient:simple_syrup]]).

Each beverage record lists its ingredients using wiki-links.
That gives you a big “recipe graph” (many-to-many) **without** giving any record more than one `parent`.

Why this matters:
- The tree (parent pointers) stays a DAG for export/navigation.
- The relationships (wiki-links) can be dense and cross-cutting for reuse and permutations.
