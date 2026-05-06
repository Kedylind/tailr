---
title: Insert 30 NYC restaurants into the database
---
# Insert Restaurant Places into Database

  ## What & Why
  The user has provided 30 real NYC restaurant entries (6 subcategories × 5 places each: fine_dining, italian, mexican, american, japanese, mediterranean). These need to be written into a one-time import script and executed so the places appear on the map, filterable by each subcategory, with Unsplash image previews.

  ## Done looks like
  - All 30 restaurants are in the database
  - Visiting the map and tapping Eat & Drink → Restaurants → (any subcategory e.g. Italian) shows relevant places as pins
  - Tapping a pin opens the place detail sheet with the correct name, description, rating, price, tags, and image

  ## Schema note
  The places table has: name, type, city, latitude, longitude, rating, price, tags, description, image, hours
  The JSON also includes "neighborhood" — skip that field, it is not in the schema.

  ## Implementation steps
  1. Create `server/import-restaurants.ts` — a standalone script with all 30 restaurant objects hardcoded as an array, that loops through them and calls `storage.createPlace()` for each. Use `db` from `./storage`. Check for duplicates by name before inserting to make the script idempotent.
  2. Run the script: `npx tsx server/import-restaurants.ts`
  3. Verify at least one place per subcategory type appears via the DB or the app UI.

  ## Relevant files
  - `server/import-restaurants.ts` (new file to create)
  - `server/storage.ts` (storage.createPlace already implemented)
  - `shared/schema.ts` (places table definition)
  - `attached_assets/Pasted--name-Le-Bernardin-type-fine-dining-city-nyc-neighborho_1776788519793.txt` (source JSON — 30 restaurants)

  ## Data summary (30 entries)
  fine_dining (5): Le Bernardin, Eleven Madison Park, Masa, Per Se, Atomix
  italian (5): Misi, Don Angie, Carbone, Via Carota, L'Artusi
  mexican (5): Oxomoco, Cosme, Claro, Atla, Casa Enrique
  american (5): Superiority Burger, Corner Bar, The Grill, Emmett's, Don't Tell Mama
  japanese (5): Jua, Sushi Noz, Tatiana, Nishida, Sushi Yasuda
  mediterranean (5): Estiatorio Milos, Lola Taverna, Le Coucou, Shukette, Agern