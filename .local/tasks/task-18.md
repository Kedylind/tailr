---
title: Show only real Google photos for every place — no stock images
---
# Show only real Google photos for every place — no stock images

## What & Why
Every place has a stock Unsplash image stored in the database (place.image) that was used as a placeholder when importing. The place detail sheet currently prepends this fake photo as the FIRST image in the carousel, so users always see a generic stock photo (e.g., a concert hall photo for "Bowery Ballroom") before the real Google Places photos.

The fix: only show place.image when Google Places returns zero real photos (as a last-resort fallback). When real photos exist, show only those.

## Done looks like
- Opening any place detail sheet shows only real Google Places photos in the carousel
- The Unsplash placeholder image never appears when Google has returned photos
- If Google returns zero photos for a place, the Unsplash placeholder is still shown so the UI doesn't break

## Files to change
- client/src/pages/Home.tsx lines 2315–2318 — the allPhotos array construction in PlaceDetailSheet

## Exact change needed
BEFORE (lines 2315-2318):
const allPhotos = [
  { url: place.image, attribution: '' },
  ...(photosData?.photos || [])
];

AFTER:
const googlePhotos = photosData?.photos ?? [];
const allPhotos = googlePhotos.length > 0
  ? googlePhotos
  : [{ url: place.image, attribution: '' }];

Also check line 2356: src={allPhotos[currentPhotoIndex]?.url || place.image} — the || place.image fallback is fine to keep as an img-load-error fallback.