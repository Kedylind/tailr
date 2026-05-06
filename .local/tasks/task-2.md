---
title: Simplify Eat & Drink to 4 subcategories
---
# Simplify Eat & Drink Subcategories

  ## What & Why
  The Eat & Drink category drawer currently shows 16 subcategories which is overwhelming. Reduce it to exactly 4: Restaurants, Coffee & Cafes, Bars, and Delis & Bodegas.

  ## Done looks like
  - Tapping "Eat & Drink" in the category drawer shows exactly 4 pill options: Restaurants, Coffee & Cafes, Bars, Delis & Bodegas
  - All other subcategories (Brunch, Fine Dining, Pizzerias, etc.) are removed
  - Filtering still works correctly when each of the 4 options is tapped

  ## Out of scope
  - Changes to any other category (Arts & Culture, Beauty & Wellness, etc.)
  - Adding new places to the database
  - Any UI redesign — just the list of subcategories

  ## Tasks
  1. **Trim eat-drink subcategories** — In the `subcategories` object at the top of Home.tsx, replace the full eat-drink array with only these 4 entries (in order): Restaurants (placeType: 'restaurant'), Coffee & Cafes (placeType: 'cafe'), Bars (placeType: 'bar'), Delis & Bodegas (placeType: 'deli').

  ## Relevant files
  - `client/src/pages/Home.tsx:21-41`