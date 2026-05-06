---
title: Add My Places tab with a heart save button on every place
---
# Add "My Places" — saved places hub with heart save button

## What & Why
Users want to save places they discover and have a dedicated space to view them. 
This adds:
1. A heart "Save" button on every place (in the detail sheet when you tap a map pin)
2. A "My Places" tab in the bottom nav (next to Explore, replacing the Discover slot)
3. A My Places page showing only the user's saved places on a map + scrollable card list

The save/unsave API (`POST /api/saved`, `DELETE /api/saved`) and hooks 
(`useSavedPlaces`, `useSavePlace`, `useUnsavePlace`) already exist in `api.ts`. 
The `savedPlaceIds` set is already computed in `Home.tsx`. No backend work needed.

## Done looks like
- Bottom nav shows: Explore | My Places | [+ center] | Feed | Games (Discover removed)
- Tapping a map pin opens the detail sheet — it has a heart icon button (filled = saved, outline = not)
- Tapping the heart toggles save/unsave instantly (optimistic UI via React Query)
- Tapping "My Places" in the nav navigates to `/my-places`
- My Places page shows saved places on a map + a scrollable list of cards below
- If no places saved yet, shows an empty state: "Tap the heart on any place to save it here"
- The save button works for logged-in users only; logged-out users see nothing or a prompt

## Files to change

### Bottom nav — `client/src/pages/Home.tsx`
- Replace "Discover" nav item with "My Places" (BookmarkIcon or HeartIcon)
- Keep the onClick navigating to `/my-places`

### Save button — `client/src/pages/Home.tsx` (PlaceDetailSheet component, ~line 2350)
- Add a heart/save button in the top-right corner of the photo area (floating button)
- Use `useSavePlace` / `useUnsavePlace` hooks from `api.ts`
- Read `savedPlaceIds` from parent — need to thread it down OR call `useSavedPlaces` inside the component
- Show filled heart (burgundy #9B2335) if saved, outline heart if not
- Button: `absolute top-12 right-3 z-20`, `w-9 h-9 bg-white/90 rounded-full flex items-center justify-center`

### New page — `client/src/pages/MyPlaces.tsx`
- Import `useSavedPlaces`, `usePlaces` from api.ts
- Show saved places on a MapView (same component used in Home.tsx)
- Below map: scrollable list of place cards
- Each card: Google photo thumbnail (use first photo from usePlacePhotos), place name, type, rating, tags
- Empty state: friendly message + icon when no places saved
- Bottom nav matches Home.tsx style (same 5 items)

### Router — `client/src/App.tsx`
- Add `import MyPlaces from "@/pages/MyPlaces"`
- Add `<Route path="/my-places"><ProtectedRoute component={MyPlaces} /></Route>`

## Notes
- `savedPlacesData` from `useSavedPlaces` returns full Place objects (with communityRating, reviewCount after task #14)
- Use the same map center/zoom as Home.tsx (NYC: 40.7128, -74.0060)
- The heart button should be visible even during photo loading (z-index above skeleton)
- Invalidate `["savedPlaces", userId]` query key after save/unsave so My Places updates immediately