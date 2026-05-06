---
title: Import all 96 Shops & Boutiques places into the map
---
# Import all 96 Shops & Boutiques places into the map

## What & Why
The user has provided 96 curated NYC spots across all 16 Shops & Boutiques subcategories (saved in attached_assets/Pasted--FASHION-boutique--1776791310066_1776791310067.txt). Create and run an import script to load them into the database so they appear on the map when any shop subcategory is selected.

## Done looks like
- server/import-shops.ts exists with all 96 places hard-coded
- Running the script inserts all 96 places (skips duplicates if re-run)
- All 16 shop types have data visible on the map when tapped from the category drawer

## The 16 types to import
boutique, vintage_shop, streetwear_shop, concept_store, bookstore, record_store, design_object_store, popup_shop, home_design, florist, antique_shop, gift_shop, food_hall, farmers_market, specialty_grocery, wine_spirits_shop

## Steps
1. Create server/import-shops.ts — read ALL place objects from the full 1289-line file at attached_assets/Pasted--FASHION-boutique--1776791310066_1776791310067.txt, following the exact same pattern as server/import-restaurants.ts (same deduplication logic, same storage.createPlace call)
2. Run: npx tsx server/import-shops.ts
3. Verify via psql that all 16 types have records

## Relevant files
- attached_assets/Pasted--FASHION-boutique--1776791310066_1776791310067.txt — source data (read the ENTIRE file, all 1289 lines)
- server/import-restaurants.ts — pattern to follow exactly
- server/storage.ts — createPlace method