---
title: Color-code map pins by macro category
---
# Color-code map pins by macro category

## What & Why
Map pins currently use the same burgundy color for every place. Assign a distinct matte, chic color to each of the 4 macro categories so users can instantly tell which type of place a pin belongs to at a glance.

## Done looks like
- Eat & Drink pins use a warm Terracotta (#B5714A) outer color
- Arts & Culture pins use a Slate Blue (#5C7A94) outer color
- Shops & Boutiques pins use a Dusty Rose (#A67C85) outer color
- Experiences & Events pins use a Sage Green (#7A9278) outer color
- All pins keep the white/cream inner fill as before
- Selected pin state still scales up and thickens the stroke, now in the category color
- Drop shadow/glow matches the category color instead of burgundy
- The user location pin is unaffected

## Out of scope
- Changing the pin shape or size
- Changing colors for the user location pin
- Any legend or color key UI

## Steps
1. Define a mapping from each macro category id (eat-drink, arts-culture, shops-boutiques, experiences-events) to its matte hex color.
2. Update `createCustomIcon` in MapView.tsx to accept and apply the category color (stroke, shadow) while keeping the cream/white fill.
3. Pass the place's macro category into `createCustomIcon` wherever pins are rendered, so each pin gets the right color automatically.

## Relevant files
- `client/src/components/Map/MapView.tsx`
- `client/src/pages/Home.tsx`