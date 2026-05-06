import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPlaceSchema, insertStorySchema, insertUserSchema, 
  insertPostSchema, insertCommentSchema, insertListSchema,
  insertReviewSchema, insertPlacePhotoSchema
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { setupAuth, isAuthenticated, signup, login, logout, getCurrentUser } from "./auth";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_API_KEY;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Set up authentication first
  await setupAuth(app);

  // Object storage routes (for photo uploads)
  registerObjectStorageRoutes(app);

  // Auth routes
  app.post('/api/auth/signup', signup);
  app.post('/api/auth/login', login);
  app.post('/api/auth/logout', logout);
  app.get('/api/auth/user', getCurrentUser);

  // Update user points (protected)
  app.post('/api/users/:id/points', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session?.userId;
      const { points } = req.body;
      if (req.params.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const user = await storage.updateUserPoints(userId!, points);
      res.json(user);
    } catch (error) {
      console.error("Error updating points:", error);
      res.status(500).json({ message: "Failed to update points" });
    }
  });

  // Get swipe status (protected)
  app.get('/api/users/:id/swipes', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session?.userId;
      if (req.params.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const status = await storage.getSwipeStatus(userId!);
      res.json(status);
    } catch (error) {
      console.error("Error getting swipe status:", error);
      res.status(500).json({ message: "Failed to get swipe status" });
    }
  });

  // Use a swipe (protected)
  app.post('/api/users/:id/swipes', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session?.userId;
      if (req.params.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const result = await storage.useSwipe(userId!);
      res.json(result);
    } catch (error) {
      console.error("Error using swipe:", error);
      res.status(500).json({ message: "Failed to use swipe" });
    }
  });

  // Places
  app.get("/api/places", async (req, res) => {
    try {
      const city = req.query.city as string;
      const places = city ? await storage.getPlacesWithReviewsByCity(city) : await storage.getAllPlacesWithReviews();
      res.json(places);
    } catch (error) {
      console.error("Error fetching places:", error);
      res.status(500).json({ error: "Failed to fetch places" });
    }
  });

  // Chatbot search endpoint - searches all places with smart matching and reasoning
  app.get("/api/places/search", async (req, res) => {
    try {
      const query = (req.query.q as string || '').toLowerCase();
      if (!query) {
        return res.json([]);
      }

      // Get all places from the database (with review summaries)
      const allPlaces = await storage.getAllPlacesWithReviews();

      // NYC Neighborhood coordinates
      const neighborhoods: Record<string, { lat: number; lng: number; radius: number; displayName: string }> = {
        'east village': { lat: 40.7265, lng: -73.9855, radius: 0.8, displayName: 'East Village' },
        'west village': { lat: 40.7358, lng: -74.0036, radius: 0.8, displayName: 'West Village' },
        'soho': { lat: 40.7233, lng: -73.9987, radius: 0.6, displayName: 'SoHo' },
        'noho': { lat: 40.7270, lng: -73.9920, radius: 0.5, displayName: 'NoHo' },
        'tribeca': { lat: 40.7163, lng: -74.0086, radius: 0.7, displayName: 'Tribeca' },
        'lower east side': { lat: 40.7150, lng: -73.9843, radius: 0.8, displayName: 'Lower East Side' },
        'les': { lat: 40.7150, lng: -73.9843, radius: 0.8, displayName: 'Lower East Side' },
        'chinatown': { lat: 40.7158, lng: -73.9970, radius: 0.5, displayName: 'Chinatown' },
        'williamsburg': { lat: 40.7081, lng: -73.9571, radius: 1.2, displayName: 'Williamsburg' },
        'dumbo': { lat: 40.7033, lng: -73.9892, radius: 0.5, displayName: 'DUMBO' },
        'hells kitchen': { lat: 40.7638, lng: -73.9918, radius: 1.0, displayName: "Hell's Kitchen" },
        "hell's kitchen": { lat: 40.7638, lng: -73.9918, radius: 1.0, displayName: "Hell's Kitchen" },
        'chelsea': { lat: 40.7465, lng: -74.0014, radius: 1.0, displayName: 'Chelsea' },
        'greenpoint': { lat: 40.7282, lng: -73.9492, radius: 1.0, displayName: 'Greenpoint' },
        'upper east side': { lat: 40.7736, lng: -73.9566, radius: 1.5, displayName: 'Upper East Side' },
        'ues': { lat: 40.7736, lng: -73.9566, radius: 1.5, displayName: 'Upper East Side' },
        'museum mile': { lat: 40.7850, lng: -73.9590, radius: 0.8, displayName: 'Museum Mile' },
        'harlem': { lat: 40.8116, lng: -73.9465, radius: 1.5, displayName: 'Harlem' },
        'east harlem': { lat: 40.7957, lng: -73.9425, radius: 1.0, displayName: 'East Harlem' },
        'midtown': { lat: 40.7549, lng: -73.9840, radius: 1.5, displayName: 'Midtown' },
        'murray hill': { lat: 40.7479, lng: -73.9757, radius: 0.8, displayName: 'Murray Hill' },
        'times square': { lat: 40.7580, lng: -73.9855, radius: 0.5, displayName: 'Times Square' },
        'upper west side': { lat: 40.7800, lng: -73.9800, radius: 2.0, displayName: 'Upper West Side' },
        'uws': { lat: 40.7800, lng: -73.9800, radius: 2.0, displayName: 'Upper West Side' },
        'lincoln center': { lat: 40.7725, lng: -73.9835, radius: 0.5, displayName: 'Lincoln Center' },
        'meatpacking': { lat: 40.7406, lng: -74.0086, radius: 0.5, displayName: 'Meatpacking' },
        'meatpacking district': { lat: 40.7406, lng: -74.0086, radius: 0.5, displayName: 'Meatpacking' },
        'bowery': { lat: 40.7220, lng: -73.9929, radius: 0.6, displayName: 'Bowery' },
        'washington heights': { lat: 40.8400, lng: -73.9400, radius: 1.5, displayName: 'Washington Heights' },
        'columbus circle': { lat: 40.7681, lng: -73.9819, radius: 0.5, displayName: 'Columbus Circle' },
        'grand central': { lat: 40.7527, lng: -73.9772, radius: 0.5, displayName: 'Grand Central' },
        'flatiron': { lat: 40.7400, lng: -73.9900, radius: 0.8, displayName: 'Flatiron' },
        'union square': { lat: 40.7359, lng: -73.9906, radius: 0.6, displayName: 'Union Square' },
        'brooklyn': { lat: 40.6782, lng: -73.9442, radius: 5.0, displayName: 'Brooklyn' },
        'manhattan': { lat: 40.7831, lng: -73.9712, radius: 8.0, displayName: 'Manhattan' },
      };

      // Type groups — each group maps user-intent keywords to the actual DB type values.
      // Multiple DB types can belong to one intent group (e.g. "coffee" covers specialty_coffee, bakery_cafe, etc.)
      const typeGroups: { keywords: string[]; types: string[]; displayName: string }[] = [
        {
          keywords: ['coffee', 'coffee shop', 'cafe', 'coffeeshop', 'espresso', 'latte', 'cappuccino', 'morning coffee', 'work from', 'matcha', 'tea', 'study', 'studying'],
          types: ['specialty_coffee', 'cafe', 'matcha_tea', 'study_cafe', 'bakery_cafe', 'rooftop_cafe', 'bakery', 'brunch_cafe'],
          displayName: 'coffee & café'
        },
        {
          keywords: ['bar', 'bars', 'drinks', 'drinking', 'cocktail', 'cocktails', 'pub', 'lounge', 'nightlife', 'night out', 'happy hour', 'beer', 'beers', 'wine bar', 'speakeasy'],
          types: ['bar', 'cocktail_bar', 'wine_bar', 'jazz_bar', 'speakeasy', 'rooftop_bar', 'sports_bar', 'activity_bar', 'brewery'],
          displayName: 'bar'
        },
        {
          keywords: ['restaurant', 'restaurants', 'food', 'eat', 'eating', 'dinner', 'lunch', 'brunch', 'dining', 'hungry', 'meal', 'pizza', 'sushi', 'tacos', 'pasta', 'italian', 'japanese', 'mexican', 'american', 'mediterranean', 'deli', 'bagel', 'sandwich', 'falafel', 'ramen', 'noodle'],
          types: ['restaurant', 'fine_dining', 'american', 'italian', 'japanese', 'mexican', 'mediterranean', 'bagel_shop', 'sandwich_shop', 'classic_deli', 'late_night', 'food_hall', 'brunch_cafe', 'bodega'],
          displayName: 'restaurant'
        },
        {
          keywords: ['vintage', 'thrift', 'consignment', 'secondhand', 'resale', 'vintage shop', 'thrift store', 'archive', 'old clothes'],
          types: ['vintage_shop'],
          displayName: 'vintage shop'
        },
        {
          keywords: ['boutique', 'streetwear', 'concept store', 'home goods', 'gift shop', 'flower shop', 'antiques', 'specialty grocery', 'wine shop', 'liquor store', 'record shop', 'bookshop'],
          types: ['boutique', 'concept_store', 'streetwear_shop', 'design_object_store', 'popup_shop', 'gift_shop', 'home_design', 'florist', 'wine_spirits_shop', 'antique_shop', 'specialty_grocery'],
          displayName: 'shop'
        },
        {
          keywords: ['shopping', 'shop around', 'browse', 'retail therapy'],
          types: ['boutique', 'concept_store', 'streetwear_shop', 'vintage_shop', 'design_object_store', 'popup_shop', 'gift_shop', 'home_design', 'florist', 'wine_spirits_shop', 'antique_shop', 'specialty_grocery'],
          displayName: 'shopping'
        },
        {
          keywords: ['museum', 'art', 'exhibition', 'gallery', 'culture', 'cultural', 'art museum', 'met', 'guggenheim', 'moma', 'whitney', 'frick', 'history', 'exhibit', 'modern art'],
          types: ['museum', 'gallery'],
          displayName: 'museum & gallery'
        },
        {
          keywords: ['architecture', 'landmark', 'building', 'historic'],
          types: ['architecture', 'scenic_view', 'waterfront_spot'],
          displayName: 'landmark'
        },
        {
          keywords: ['gym', 'fitness', 'workout', 'exercise', 'training', 'yoga', 'pilates', 'crossfit', 'spin class'],
          types: ['gym'],
          displayName: 'gym'
        },
        {
          keywords: ['movie', 'movies', 'film', 'cinema', 'theatre', 'theater', 'show', 'comedy', 'stand-up', 'stand up', 'concert', 'live music', 'performance', 'jazz', 'play'],
          types: ['cinema', 'theatre', 'concert_venue', 'comedy_club', 'jazz_bar'],
          displayName: 'arts & entertainment'
        },
        {
          keywords: ['market', 'farmers market', 'outdoor', 'park', 'nature', 'scenic', 'waterfront', 'view', 'outside', 'fresh air'],
          types: ['farmers_market', 'market', 'outdoor_activity', 'pocket_park', 'scenic_view', 'waterfront_spot'],
          displayName: 'outdoor'
        },
        {
          keywords: ['event', 'experience', 'tour', 'class', 'workshop', 'tasting', 'popup', 'festival', 'sports', 'activity', 'something to do', 'fun', 'seasonal'],
          types: ['class_workshop', 'tasting_event', 'popup_event', 'festival', 'art_fair', 'tour', 'sports_event', 'seasonal_event', 'party'],
          displayName: 'experience'
        },
        {
          keywords: ['hidden gem', 'secret spot', 'local gem', 'off the beaten path', 'locals only', 'discover', 'underground'],
          types: ['hidden_spot', 'local_gem'],
          displayName: 'hidden gem'
        },
        {
          keywords: ['bookstore', 'books', 'reading', 'record', 'records', 'vinyl'],
          types: ['bookstore', 'record_store'],
          displayName: 'bookstore & records'
        },
      ];

      // Vibe/mood keywords - this is key for understanding intent
      const vibeKeywords: Record<string, string[]> = {
        'cozy': ['cozy', 'warm', 'intimate', 'comfortable', 'homey', 'quiet', 'chill', 'relaxed', 'calm'],
        'trendy': ['trendy', 'hip', 'cool', 'modern', 'stylish', 'instagram', 'aesthetic', 'chic'],
        'romantic': ['romantic', 'date', 'date night', 'intimate', 'candle', 'couples'],
        'lively': ['lively', 'fun', 'energetic', 'party', 'loud', 'bustling', 'vibrant', 'exciting'],
        'hidden': ['hidden', 'secret', 'speakeasy', 'underground', 'tucked away', 'off the beaten path', 'locals only'],
        'upscale': ['upscale', 'fancy', 'nice', 'classy', 'elegant', 'high end', 'special occasion', 'splurge'],
        'casual': ['casual', 'laid back', 'easygoing', 'everyday', 'low key', 'simple'],
        'artsy': ['artsy', 'artistic', 'creative', 'eclectic', 'bohemian', 'indie'],
        'classic': ['classic', 'traditional', 'old school', 'iconic', 'historic', 'timeless'],
      };

      // Price keywords
      const priceKeywords: Record<string, string[]> = {
        '$': ['cheap', 'budget', 'affordable', 'inexpensive', 'value', 'under $20'],
        '$$': ['moderate', 'mid-range', 'reasonable'],
        '$$$': ['upscale', 'nice', 'fancy', 'pricey'],
        '$$$$': ['expensive', 'splurge', 'high end', 'luxury', 'special occasion'],
      };

      // Haversine distance
      const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      };

      // Parse user intent
      let detectedNeighborhood: { coords: { lat: number; lng: number; radius: number }; name: string } | null = null;
      for (const [name, data] of Object.entries(neighborhoods)) {
        if (query.includes(name)) {
          detectedNeighborhood = { coords: data, name: data.displayName };
          break;
        }
      }

      // Match type groups — use whole-word boundaries to avoid "bar" matching "bakery" etc.
      const wordBoundary = (kw: string, q: string) => {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?<![a-z])${escaped}(?![a-z])`).test(q);
      };
      const detectedGroups = typeGroups.filter(group =>
        group.keywords.some(kw => wordBoundary(kw, query))
      );
      const matchedTypeSet = new Set(detectedGroups.flatMap(g => g.types));

      const detectedVibes: string[] = [];
      for (const [vibe, keywords] of Object.entries(vibeKeywords)) {
        if (keywords.some(kw => query.includes(kw))) {
          detectedVibes.push(vibe);
        }
      }

      let detectedPrice: string | null = null;
      for (const [price, keywords] of Object.entries(priceKeywords)) {
        if (keywords.some(kw => query.includes(kw))) {
          detectedPrice = price;
          break;
        }
      }

      // Score each place based on how well it matches the query
      const scoredPlaces = allPlaces.map(place => {
        let score = 0;
        const reasons: string[] = [];

        // Type match (highest weight) — hard exclusion when type is specified
        if (detectedGroups.length > 0) {
          if (matchedTypeSet.has(place.type)) {
            score += 60;
            const matchedGroup = detectedGroups.find(g => g.types.includes(place.type));
            reasons.push(`It's a ${matchedGroup?.displayName || place.type.replace(/_/g, ' ')}`);
          } else {
            score -= 60; // Hard penalty — neighbourhood bonus can never overcome this
          }
        }

        // Neighborhood match
        if (detectedNeighborhood) {
          const dist = getDistance(place.latitude, place.longitude, detectedNeighborhood.coords.lat, detectedNeighborhood.coords.lng);
          if (dist <= detectedNeighborhood.coords.radius) {
            score += 40;
            reasons.push(`Located in ${detectedNeighborhood.name}`);
          } else if (dist <= detectedNeighborhood.coords.radius * 2) {
            score += 15;
            reasons.push(`Near ${detectedNeighborhood.name}`);
          } else {
            score -= 20; // Penalty for being far when neighborhood was specified
          }
        }

        // Vibe match (check tags and description)
        const placeTags = (place.tags || []).map(t => t.toLowerCase());
        const placeDesc = (place.description || '').toLowerCase();
        for (const vibe of detectedVibes) {
          const vibeKws = vibeKeywords[vibe] || [];
          if (placeTags.some(t => vibeKws.includes(t)) || vibeKws.some(kw => placeDesc.includes(kw))) {
            score += 25;
            reasons.push(`Has a ${vibe} vibe`);
          }
        }

        // Price match
        if (detectedPrice && place.price === detectedPrice) {
          score += 15;
          reasons.push(`Matches your budget (${detectedPrice})`);
        }

        // Rating bonus
        if (place.rating >= 4.5) {
          score += 10;
          reasons.push(`Highly rated (${place.rating}★)`);
        } else if (place.rating >= 4.0) {
          score += 5;
        }

        // Name match bonus
        const queryWords = query.split(/\s+/).filter(w => w.length > 2);
        const nameWords = place.name.toLowerCase().split(/\s+/);
        if (queryWords.some(qw => nameWords.some(nw => nw.includes(qw)))) {
          score += 30;
          reasons.push(`Matches "${place.name}"`);
        }

        // Tag overlap bonus
        const matchingTags = placeTags.filter(t => query.includes(t));
        if (matchingTags.length > 0) {
          score += matchingTags.length * 10;
          if (!reasons.some(r => r.includes('vibe'))) {
            reasons.push(`Known for ${matchingTags.slice(0, 2).join(' & ')}`);
          }
        }

        return { 
          place, 
          score, 
          reason: reasons.length > 0 ? reasons.slice(0, 2).join('. ') + '.' : `Popular ${place.type.replace('_', ' ')} with ${place.rating}★ rating.`
        };
      });

      // Filter out places with very low scores
      const sortParam = (req.query.sort as string || '').toLowerCase();
      const minScore = detectedGroups.length > 0 || detectedNeighborhood ? 20 : 0;
      const eligible = scoredPlaces.filter(sp => sp.score >= minScore);

      let sorted;
      if (sortParam === 'community_rating') {
        // Sort the full eligible set by community rating desc (unrated places last)
        // Use relevance score as a tie-breaker for equal community ratings
        sorted = eligible.sort((a, b) => {
          const ratingA = a.place.communityRating ?? -1;
          const ratingB = b.place.communityRating ?? -1;
          if (ratingB !== ratingA) return ratingB - ratingA;
          return b.score - a.score;
        });
      } else {
        sorted = eligible.sort((a, b) => b.score - a.score);
      }

      const results = sorted
        .slice(0, 5)
        .map(sp => ({ ...sp.place, reason: sp.reason }));

      res.json(results);
    } catch (error) {
      console.error("Error searching places:", error);
      res.status(500).json({ error: "Failed to search places" });
    }
  });

  app.get("/api/places/:id", async (req, res) => {
    try {
      const place = await storage.getPlace(req.params.id);
      if (!place) {
        return res.status(404).json({ error: "Place not found" });
      }
      res.json(place);
    } catch (error) {
      console.error("Error fetching place:", error);
      res.status(500).json({ error: "Failed to fetch place" });
    }
  });

  app.post("/api/places", async (req, res) => {
    try {
      const parsed = insertPlaceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const place = await storage.createPlace(parsed.data);
      res.status(201).json(place);
    } catch (error) {
      console.error("Error creating place:", error);
      res.status(500).json({ error: "Failed to create place" });
    }
  });

  // Place Photos API (Google + community)
  app.get("/api/places/:id/photos", async (req, res) => {
    try {
      const place = await storage.getPlace(req.params.id);
      if (!place) {
        return res.status(404).json({ error: "Place not found" });
      }

      // Fetch community-submitted photos
      const communityPhotos = await storage.getPlaceCommunityPhotos(req.params.id);
      const communityPhotosMapped = communityPhotos.map(p => ({
        id: p.id,
        userId: p.userId,
        url: p.url,
        attribution: '',
        caption: p.caption,
        addedBy: p.user ? `${p.user.firstName || p.user.username || 'User'}` : 'User',
        isCommunity: true,
      }));

      // Fetch Google photos if API key is available
      let googlePhotos: { url: string; attribution: string }[] = [];
      if (GOOGLE_PLACES_API_KEY) {
        try {
          const searchQuery = encodeURIComponent(`${place.name} NYC`);
          const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${searchQuery}&key=${GOOGLE_PLACES_API_KEY}`;
          
          const searchResponse = await fetch(searchUrl);
          const searchData = await searchResponse.json();
          
          if (searchData.status === 'OK' && searchData.results?.[0]) {
            const googlePlaceId = searchData.results[0].place_id;
            const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${googlePlaceId}&fields=photos&key=${GOOGLE_PLACES_API_KEY}`;
            const detailsResponse = await fetch(detailsUrl);
            const detailsData = await detailsResponse.json();

            if (detailsData.status === 'OK' && detailsData.result?.photos) {
              googlePhotos = detailsData.result.photos.slice(0, 10).map((photo: any) => ({
                url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photo.photo_reference}&key=${GOOGLE_PLACES_API_KEY}`,
                attribution: photo.html_attributions?.[0] || '',
                isCommunity: false,
              }));
            }
          }
        } catch (googleError) {
          console.error("Error fetching Google photos:", googleError);
        }
      }

      // Community photos first, then Google photos
      const photos = [...communityPhotosMapped, ...googlePhotos];
      res.json({ photos });
    } catch (error) {
      console.error("Error fetching place photos:", error);
      res.status(500).json({ error: "Failed to fetch place photos" });
    }
  });

  // Add user photo to a place (protected)
  app.post("/api/places/:id/photos", isAuthenticated, async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const place = await storage.getPlace(req.params.id);
      if (!place) return res.status(404).json({ error: "Place not found" });

      const parsed = insertPlacePhotoSchema.safeParse({
        ...req.body,
        userId,
        placeId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }

      // Validate URL scheme (must be http/https) or an object storage path (/objects/...)
      const isObjectPath = parsed.data.url.startsWith('/objects/');
      if (!isObjectPath) {
        try {
          const parsedUrl = new URL(parsed.data.url);
          if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return res.status(400).json({ error: "Photo URL must use http or https" });
          }
        } catch {
          return res.status(400).json({ error: "Invalid photo URL" });
        }
      }

      // For object-storage uploads, set the ACL to public so the gallery can serve them
      if (isObjectPath) {
        try {
          const objService = new ObjectStorageService();
          await objService.trySetObjectEntityAclPolicy(parsed.data.url, {
            owner: String(userId),
            visibility: "public",
          });
        } catch (aclErr) {
          console.error("Failed to set ACL for uploaded photo:", aclErr);
          return res.status(500).json({ error: "Failed to finalize photo upload" });
        }
      }

      const photo = await storage.addPlacePhoto(parsed.data);
      res.status(201).json({ photo });
    } catch (error) {
      console.error("Error adding place photo:", error);
      res.status(500).json({ error: "Failed to add photo" });
    }
  });

  // Delete a community photo (only by the user who added it)
  app.delete("/api/places/:id/photos/:photoId", isAuthenticated, async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const deleted = await storage.deletePlacePhoto(req.params.photoId, userId, req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Photo not found or not authorized" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting place photo:", error);
      res.status(500).json({ error: "Failed to delete photo" });
    }
  });

  // Reviews
  app.get("/api/places/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getPlaceReviews(req.params.id);
      const avgRating = await storage.getPlaceAverageRating(req.params.id);
      res.json({ reviews, avgRating });
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/places/:id/reviews", isAuthenticated, async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const parsed = insertReviewSchema.safeParse({
        ...req.body,
        userId,
        placeId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }

      if (parsed.data.rating < 1 || parsed.data.rating > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }

      const existing = await storage.getUserReviewForPlace(userId, req.params.id);
      if (existing) {
        return res.status(409).json({ error: "You have already reviewed this place" });
      }

      const review = await storage.createReview(parsed.data);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.put("/api/places/:id/reviews/:reviewId", isAuthenticated, async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const existing = await storage.getUserReviewForPlace(userId, req.params.id);
      if (!existing || existing.id !== req.params.reviewId) {
        return res.status(403).json({ error: "You can only edit your own reviews" });
      }

      const { rating, text } = req.body;
      if (typeof rating !== "number" || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }

      const review = await storage.updateReview(req.params.reviewId, { rating, text });
      res.json(review);
    } catch (error) {
      console.error("Error updating review:", error);
      res.status(500).json({ error: "Failed to update review" });
    }
  });

  app.delete("/api/places/:id/reviews/:reviewId", isAuthenticated, async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const existing = await storage.getUserReviewForPlace(userId, req.params.id);
      if (!existing || existing.id !== req.params.reviewId) {
        return res.status(403).json({ error: "You can only delete your own reviews" });
      }

      await storage.deleteReview(req.params.reviewId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting review:", error);
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  // Admin endpoint to update all vintage shop photos from Google Places
  app.post("/api/admin/update-vintage-photos", async (req, res) => {
    try {
      if (!GOOGLE_PLACES_API_KEY) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      const allPlaces = await storage.getAllPlaces();
      const vintageShops = allPlaces.filter(p => p.type === 'vintage_shop');
      
      const results: { name: string; status: string; photoUrl?: string; apiStatus?: string; errorMessage?: string }[] = [];
      
      for (const shop of vintageShops) {
        try {
          // Use legacy Text Search API
          const searchQuery = encodeURIComponent(`${shop.name} New York vintage`);
          const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${searchQuery}&key=${GOOGLE_PLACES_API_KEY}`;
          
          console.log(`Searching for: ${shop.name}`);
          const searchResponse = await fetch(searchUrl);
          const searchData = await searchResponse.json();
          console.log(`API response for ${shop.name}:`, searchData.status, searchData.error_message || '');
          
          // Check for errors - include error_message from Google
          if (searchData.status !== 'OK') {
            results.push({ 
              name: shop.name, 
              status: 'api_error', 
              apiStatus: searchData.status,
              errorMessage: searchData.error_message || 'Unknown error'
            });
            continue;
          }
          
          if (!searchData.results?.[0]) {
            results.push({ name: shop.name, status: 'not_found' });
            continue;
          }

          const googlePlace = searchData.results[0];
          
          // Check if there are photos
          if (googlePlace.photos && googlePlace.photos.length > 0) {
            const photoRef = googlePlace.photos[0].photo_reference;
            const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${GOOGLE_PLACES_API_KEY}`;
            
            // Update the place in database
            await storage.updatePlaceImage(shop.id, photoUrl);
            results.push({ name: shop.name, status: 'updated', photoUrl });
          } else {
            results.push({ name: shop.name, status: 'no_photos' });
          }
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (err: any) {
          console.error(`Error for ${shop.name}:`, err.message);
          results.push({ name: shop.name, status: 'error', errorMessage: err.message });
        }
      }
      
      res.json({ updated: results.filter(r => r.status === 'updated').length, results });
    } catch (error) {
      console.error("Error updating vintage photos:", error);
      res.status(500).json({ error: "Failed to update vintage photos" });
    }
  });

  // Posts
  app.post("/api/posts", async (req, res) => {
    try {
      const parsed = insertPostSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const post = await storage.createPost(parsed.data);
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  app.get("/api/feed/:userId", async (req, res) => {
    try {
      const posts = await storage.getFeedPosts(req.params.userId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ error: "Failed to fetch feed" });
    }
  });

  app.get("/api/posts/user/:userId", async (req, res) => {
    try {
      const posts = await storage.getUserPosts(req.params.userId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      res.status(500).json({ error: "Failed to fetch user posts" });
    }
  });

  app.get("/api/checkins", async (req, res) => {
    try {
      const city = req.query.city as string | undefined;
      const checkins = await storage.getRecentCheckIns(city);
      res.json(checkins);
    } catch (error) {
      console.error("Error fetching check-ins:", error);
      res.status(500).json({ error: "Failed to fetch check-ins" });
    }
  });

  app.delete("/api/posts/:id", async (req, res) => {
    try {
      await storage.deletePost(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // Post Likes
  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      const like = await storage.likePost(req.params.id, userId);
      res.status(201).json(like);
    } catch (error) {
      console.error("Error liking post:", error);
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  app.delete("/api/posts/:id/like", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      await storage.unlikePost(req.params.id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unliking post:", error);
      res.status(500).json({ error: "Failed to unlike post" });
    }
  });

  app.get("/api/posts/:id/liked", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId query param is required" });
      }
      const isLiked = await storage.isPostLiked(req.params.id, userId);
      res.json({ isLiked });
    } catch (error) {
      console.error("Error checking like status:", error);
      res.status(500).json({ error: "Failed to check like status" });
    }
  });

  // Comments
  app.post("/api/comments", async (req, res) => {
    try {
      const parsed = insertCommentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const comment = await storage.createComment(parsed.data);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getPostComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.delete("/api/comments/:id", async (req, res) => {
    try {
      await storage.deleteComment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // Saved Places
  app.post("/api/saved", async (req, res) => {
    try {
      const { userId, placeId } = req.body;
      if (!userId || !placeId) {
        return res.status(400).json({ error: "userId and placeId are required" });
      }
      const saved = await storage.savePlace(userId, placeId);
      res.status(201).json(saved);
    } catch (error) {
      console.error("Error saving place:", error);
      res.status(500).json({ error: "Failed to save place" });
    }
  });

  app.delete("/api/saved", async (req, res) => {
    try {
      const { userId, placeId } = req.body;
      if (!userId || !placeId) {
        return res.status(400).json({ error: "userId and placeId are required" });
      }
      await storage.unsavePlace(userId, placeId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unsaving place:", error);
      res.status(500).json({ error: "Failed to unsave place" });
    }
  });

  app.get("/api/saved/:userId", async (req, res) => {
    try {
      const places = await storage.getSavedPlaces(req.params.userId);
      res.json(places);
    } catch (error) {
      console.error("Error fetching saved places:", error);
      res.status(500).json({ error: "Failed to fetch saved places" });
    }
  });

  app.get("/api/saved/check", async (req, res) => {
    try {
      const { userId, placeId } = req.query;
      if (!userId || !placeId) {
        return res.status(400).json({ error: "userId and placeId query params are required" });
      }
      const isSaved = await storage.isPlaceSaved(userId as string, placeId as string);
      res.json({ isSaved });
    } catch (error) {
      console.error("Error checking saved status:", error);
      res.status(500).json({ error: "Failed to check saved status" });
    }
  });

  // Lists
  app.post("/api/lists", async (req, res) => {
    try {
      const parsed = insertListSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const list = await storage.createList(parsed.data);
      res.status(201).json(list);
    } catch (error) {
      console.error("Error creating list:", error);
      res.status(500).json({ error: "Failed to create list" });
    }
  });

  app.get("/api/lists/:id", async (req, res) => {
    try {
      const list = await storage.getList(req.params.id);
      if (!list) {
        return res.status(404).json({ error: "List not found" });
      }
      res.json(list);
    } catch (error) {
      console.error("Error fetching list:", error);
      res.status(500).json({ error: "Failed to fetch list" });
    }
  });

  app.put("/api/lists/:id", async (req, res) => {
    try {
      const list = await storage.updateList(req.params.id, req.body);
      if (!list) {
        return res.status(404).json({ error: "List not found" });
      }
      res.json(list);
    } catch (error) {
      console.error("Error updating list:", error);
      res.status(500).json({ error: "Failed to update list" });
    }
  });

  app.delete("/api/lists/:id", async (req, res) => {
    try {
      await storage.deleteList(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting list:", error);
      res.status(500).json({ error: "Failed to delete list" });
    }
  });

  app.get("/api/lists/user/:userId", async (req, res) => {
    try {
      const lists = await storage.getUserLists(req.params.userId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching user lists:", error);
      res.status(500).json({ error: "Failed to fetch user lists" });
    }
  });

  app.get("/api/lists/user/:userId/public", async (req, res) => {
    try {
      const lists = await storage.getUserPublicLists(req.params.userId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching public lists:", error);
      res.status(500).json({ error: "Failed to fetch public lists" });
    }
  });

  app.post("/api/lists/:id/items", async (req, res) => {
    try {
      const { placeId, note } = req.body;
      if (!placeId) {
        return res.status(400).json({ error: "placeId is required" });
      }
      const item = await storage.addToList(req.params.id, placeId, note);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error adding to list:", error);
      res.status(500).json({ error: "Failed to add to list" });
    }
  });

  app.delete("/api/lists/:id/items/:placeId", async (req, res) => {
    try {
      await storage.removeFromList(req.params.id, req.params.placeId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from list:", error);
      res.status(500).json({ error: "Failed to remove from list" });
    }
  });

  // Notifications
  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.params.userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/:userId/unread", async (req, res) => {
    try {
      const count = await storage.getUnreadCount(req.params.userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ error: "Failed to fetch unread count" });
    }
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification read:", error);
      res.status(500).json({ error: "Failed to mark notification read" });
    }
  });

  app.post("/api/notifications/:userId/read-all", async (req, res) => {
    try {
      await storage.markAllNotificationsRead(req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications read:", error);
      res.status(500).json({ error: "Failed to mark all notifications read" });
    }
  });

  // Stories (legacy)
  app.get("/api/stories", async (req, res) => {
    try {
      const stories = await storage.getAllStories();
      res.json(stories);
    } catch (error) {
      console.error("Error fetching stories:", error);
      res.status(500).json({ error: "Failed to fetch stories" });
    }
  });

  app.get("/api/stories/user/:userId", async (req, res) => {
    try {
      const stories = await storage.getStoriesByUser(req.params.userId);
      res.json(stories);
    } catch (error) {
      console.error("Error fetching user stories:", error);
      res.status(500).json({ error: "Failed to fetch user stories" });
    }
  });

  app.post("/api/stories", async (req, res) => {
    try {
      const parsed = insertStorySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const story = await storage.createStory(parsed.data);
      res.status(201).json(story);
    } catch (error) {
      console.error("Error creating story:", error);
      res.status(500).json({ error: "Failed to create story" });
    }
  });

  app.post("/api/stories/:id/like", async (req, res) => {
    try {
      await storage.likeStory(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking story:", error);
      res.status(500).json({ error: "Failed to like story" });
    }
  });

  // Users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const followerCount = await storage.getFollowerCount(req.params.id);
      const followingCount = await storage.getFollowingCount(req.params.id);
      res.json({ ...user, followerCount, followingCount });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/users/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }
      const users = await storage.searchUsers(query);
      res.json(users);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ error: "Failed to search users" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      }
      const user = await storage.createUser(parsed.data);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.updateUser(req.params.id, req.body);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Followers
  app.post("/api/follow", async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      if (!followerId || !followingId) {
        return res.status(400).json({ error: "followerId and followingId are required" });
      }
      const follower = await storage.followUser(followerId, followingId);
      res.status(201).json(follower);
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ error: "Failed to follow user" });
    }
  });

  app.delete("/api/follow", async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      if (!followerId || !followingId) {
        return res.status(400).json({ error: "followerId and followingId are required" });
      }
      await storage.unfollowUser(followerId, followingId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ error: "Failed to unfollow user" });
    }
  });

  app.get("/api/follow/check", async (req, res) => {
    try {
      const { followerId, followingId } = req.query;
      if (!followerId || !followingId) {
        return res.status(400).json({ error: "followerId and followingId query params are required" });
      }
      const isFollowing = await storage.isFollowing(followerId as string, followingId as string);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ error: "Failed to check follow status" });
    }
  });

  app.get("/api/followers/:userId", async (req, res) => {
    try {
      const followers = await storage.getFollowers(req.params.userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ error: "Failed to fetch followers" });
    }
  });

  app.get("/api/following/:userId", async (req, res) => {
    try {
      const following = await storage.getFollowing(req.params.userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ error: "Failed to fetch following" });
    }
  });

  app.post("/api/suggestions", async (req, res) => {
    try {
      const { insertPlaceSuggestionSchema } = await import("@shared/schema");
      const data = insertPlaceSuggestionSchema.parse(req.body);
      const suggestion = await storage.createPlaceSuggestion(data);
      res.json(suggestion);
    } catch (error) {
      console.error("Error creating suggestion:", error);
      res.status(500).json({ error: "Failed to submit suggestion" });
    }
  });

  return httpServer;
}
