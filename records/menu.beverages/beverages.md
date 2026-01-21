---
typeId: menu
recordId: beverages
fields:
  name: "Beverages"
  description: "Customer-facing drinks menu (plus an internal ops subtree)."
  audience: "customers"
---
This is the beverages root. Anything with `parent: menu:beverages` will export underneath it.

Important:
- `parent` controls *where it lives* in the exported tree (DAG; one parent max).
- Wiki-links like [[ingredient:eureka-lemon]] control *what it uses / references*.
