---
title: Restructure Shops & Boutiques into 4×4 card grid
---
# Restructure Shops & Boutiques Section

## What & Why
Redesign the Shops & Boutiques category drawer to match the Eat & Drink section's visual pattern: replace the current flat pill-list of 14 subcategories with 4 top-level category cards (2×2 grid), each drilling into 4 sub-subcategory gradient cards. This makes the section more discoverable and visually consistent with the rest of the app.

## Done looks like
- Opening "Shops & Boutiques" shows a 2×2 grid of 4 large cards: Fashion, Books & Culture, Home & Living, Food & Markets
- Tapping any card opens a 2×2 grid of 4 gradient sub-subcategory cards (same style as Eat & Drink)
- Tapping a sub-subcategory filters the map and shows the correct places
- The filter banner on the map shows the human-readable label (already handled by placeTypeLabels)
- New place types `antique_shop` and `gift_shop` are wired up and ready for data import
- The old pill-style flat list for shops-boutiques is removed

## Out of scope
- Importing actual place data (user will provide JSON and import separately)
- Changes to any other category (Beauty & Wellness, Experiences & Events, etc.)

## Steps

1. **Update the selectedSubcategory type** — Add the four new shop subcategory keys (`shops-fashion`, `shops-books`, `shops-home`, `shops-food`) to the union type used by `selectedSubcategory` state.

2. **Add 4-card top-level grid for Shops & Boutiques** — Replace the existing pill-list fallback (used by shops-boutiques) with a dedicated 2×2 card grid identical in style to the Arts & Culture and Eat & Drink grids. Cards: Fashion (ShoppingBag icon, warm gradient), Books & Culture (BookOpen icon, stone gradient), Home & Living (HomeIcon icon, green gradient), Food & Markets (UtensilsCrossed icon, amber gradient).

3. **Add sub-subcategory grids for each of the 4 cards** — When a top-level shop card is selected, show a 2×2 gradient card grid:
   - Fashion → Boutiques (`boutique`), Vintage & Thrift (`vintage_shop`), Streetwear & Sneakers (`streetwear_shop`), Concept Stores (`concept_store`)
   - Books & Culture → Bookstores (`bookstore`), Record Stores (`record_store`), Art & Design Objects (`design_object_store`), Pop-up Shops (`popup_shop`)
   - Home & Living → Home & Design (`home_design`), Florists (`florist`), Antique Shops (`antique_shop`), Gift Shops (`gift_shop`)
   - Food & Markets → Food Halls (`food_hall`), Farmers Markets (`farmers_market`), Specialty Grocers (`specialty_grocery`), Wine & Spirits (`wine_spirits_shop`)

4. **Update placeTypeLabels and filter banner** — Add `antique_shop` and `gift_shop` to the `placeTypeLabels` map so the banner shows proper names. Ensure these two new types are included in the "shops" icon bucket in the banner icon logic.

5. **Remove the old pill-list fallback** — Delete or update the generic `selectedCategory !== 'eat-drink' && selectedCategory !== 'arts-culture'` pill renderer so it no longer fires for `shops-boutiques`.

## Relevant files
- `client/src/pages/Home.tsx:1-20,160-237,1155-1382`