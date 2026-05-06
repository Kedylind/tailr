import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useLocation, useSearch } from "wouter";
import MapView from "@/components/Map/MapView";
import ChatInterface from "@/components/Chat/ChatInterface";
import { usePlaces, CITIES, useUnreadCount, usePlacePhotos, useAddPlacePhoto, useDeletePlacePhoto, useSavedPlaces, useSavePlace, useUnsavePlace, getDisplayName, getAvatarUrl, usePlaceReviews, useSubmitReview, useUpdateReview, useDeleteReview, type Place } from "@/lib/api";
import { useCurrentUser } from "@/lib/userContext";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Navigation, MapIcon, Heart, PlusCircle, User, MapPin, Compass, Search, ChevronLeft, ChevronRight, ChevronDown, Image, Frame, Microscope, Landmark, Home as HomeIcon, Film, Sparkle, Baby, UtensilsCrossed, Palette, Sparkles, ShoppingBag, Calendar, Gem, Wand2, Clock, Gamepad2, Bell, Settings, Bookmark, LogOut, Music, Wine, Building2, Users, KeyRound, Coffee, Beer, Pizza, Leaf, Globe, Flame, Sun, GlassWater, BookOpen, Sandwich, ChefHat, Mic, Theater, Zap, Upload, Trash2 } from "lucide-react";
import { useUpload } from "@/hooks/use-upload";
import { Button } from "@/components/ui/button";
import { TailrLogo, TailrIcon } from "@/components/ui/TailrLogo";
import SuggestPlaceModal from "@/components/SuggestPlaceModal";

const categories = [
  { id: 'eat-drink', label: 'Eat & Drink', icon: UtensilsCrossed, types: ['restaurant', 'bar', 'cafe', 'bakery', 'deli', 'pizza_restaurant', 'wine_bar', 'cocktail_bar', 'rooftop_bar', 'speakeasy', 'brewery', 'sports_bar', 'jazz_bar', 'dessert', 'ice_cream', 'street_food', 'fast_casual'] },
  { id: 'arts-culture', label: 'Arts & Culture', icon: Palette, types: ['museum', 'gallery', 'jazz_bar', 'cinema', 'theatre', 'comedy_club', 'live_music_venue', 'performing_arts', 'exhibition', 'architecture', 'landmark', 'library', 'cultural_center'] },
  { id: 'shops-boutiques', label: 'Shops & Boutiques', icon: ShoppingBag, types: ['boutique', 'vintage_shop', 'streetwear_shop', 'concept_store', 'bookstore', 'record_store', 'home_design', 'design_object_store', 'food_hall', 'market', 'farmers_market', 'popup_shop', 'specialty_grocery', 'wine_spirits_shop', 'florist', 'antique_shop', 'gift_shop'] },
  { id: 'experiences-events', label: 'Experiences & Events', icon: Calendar, types: ['concert_venue', 'comedy_club', 'theatre', 'party', 'class_workshop', 'tasting_event'] },
];

const subcategories: Record<string, { id: string; label: string; placeType?: string }[]> = {
  'eat-drink': [
    { id: 'restaurant', label: 'Restaurants', placeType: 'restaurant' },
    { id: 'cafe', label: 'Coffee & Cafes', placeType: 'cafe' },
    { id: 'bar', label: 'Bars', placeType: 'bar' },
    { id: 'deli', label: 'Delis & Bodegas', placeType: 'deli' },
  ],
  'arts-culture': [
    { id: 'museums', label: 'Museums', placeType: 'museum' },
    { id: 'galleries', label: 'Galleries', placeType: 'gallery' },
    { id: 'jazz', label: 'Jazz Clubs', placeType: 'jazz_bar' },
    { id: 'cinema', label: 'Films & Cinema', placeType: 'cinema' },
  ],
  'experiences-events': [
    { id: 'concerts', label: 'Live Music', placeType: 'concert_venue' },
    { id: 'comedy-shows', label: 'Comedy', placeType: 'comedy_club' },
    { id: 'theatre-shows', label: 'Theatre', placeType: 'theatre' },
    { id: 'nightlife', label: 'Nightlife', placeType: 'party' },
    { id: 'classes', label: 'Workshops & Classes', placeType: 'class_workshop' },
    { id: 'tastings', label: 'Food & Drink Events', placeType: 'tasting_event' },
  ],
};

const museumTypeConfig: Record<string, { label: string; tags: string[]; icon: any; isSpecial?: boolean }> = {
  'for-you': { label: 'For You', tags: [], icon: Heart, isSpecial: true },
  'art-design': { label: 'Art & Design', tags: ['art', 'design', 'fine_art', 'contemporary', 'modern', 'minimalist', 'drawing', 'photography', 'folk', 'craft', 'cutting-edge', 'emerging', 'visual', 'exhibitions', 'artsy', 'creative', 'jewelry', 'american', 'european', 'asian_art'], icon: Frame },
  'science-nature-tech': { label: 'Science, Nature & Technology', tags: ['science', 'nature', 'technology', 'interactive', 'transit', 'urban'], icon: Microscope },
  'history-culture': { label: 'History & Culture', tags: ['history', 'cultural', 'historic', 'archives', 'urban', 'jewish', 'latinx', 'black_art', 'culture', 'nyc', 'local', 'community', 'literature', 'intellectual', 'literary', 'vibrant'], icon: Landmark },
  'historic-houses': { label: 'Historic Houses & Architecture', tags: ['historic', 'architecture', 'elegant', 'library', 'classic', 'grand', 'romantic', 'luxury', 'iconic', 'books', 'typography'], icon: HomeIcon },
  'film-theater': { label: 'Film, Theater & Performing Arts', tags: ['media', 'tv', 'retro', 'nostalgic', 'film', 'theater', 'bowery'], icon: Film },
  'experiential-pop': { label: 'Experiential & Pop Culture', tags: ['interactive', 'fun', 'touristy', 'family', 'pop', 'busy', 'rooftop'], icon: Sparkle },
  'family-kids': { label: 'Family & Kids', tags: ['family', 'interactive', 'fun', 'kids', 'touristy'], icon: Baby },
  'hidden-gems-niche': { label: 'Hidden Gems & Niche', tags: ['hidden_gem', 'quiet', 'intimate', 'cozy', 'mystical', 'spiritual', 'serene', 'mindful', 'tibetan', 'himalayan', 'buddhist', 'minimal'], icon: Star },
};

const galleryTypeConfig: Record<string, { label: string; tags: string[]; icon: any; isSpecial?: boolean }> = {
  'for-you': { label: 'For You', tags: [], icon: Heart, isSpecial: true },
  'contemporary': { label: 'Contemporary Art', tags: ['contemporary', 'conceptual', 'international', 'premium', 'curated', 'edgy'], icon: Sparkle },
  'modern': { label: 'Modern Art', tags: ['modern', 'postwar', 'historical', 'historic'], icon: Frame },
  'photography': { label: 'Photography', tags: ['photography', 'photo', 'fine_art'], icon: Image },
  'design': { label: 'Design', tags: ['design', 'mid_century', 'luxury', 'art_deco', 'collectible'], icon: Palette },
  'blue-chip': { label: 'Blue-Chip', tags: ['blue_chip', 'prestigious', 'prestige', 'global'], icon: Gem },
  'emerging': { label: 'Emerging Artist', tags: ['emerging', 'new_talent', 'new_art', 'experimental'], icon: Star },
  'artist-run': { label: 'Artist-Run Space', tags: ['artist_run', 'avant_garde', 'pop_contemporary', 'legendary'], icon: Wand2 },
  'nonprofit': { label: 'Nonprofit Art Space', tags: ['nonprofit', 'performance', 'multidisciplinary', 'residency'], icon: Heart },
};

const jazzTypeConfig: Record<string, { label: string; tags: string[]; icon: any; isSpecial?: boolean }> = {
  'for-you': { label: 'For You', tags: [], icon: Heart, isSpecial: true },
  'legendary': { label: 'Legendary & Historic', tags: ['legendary', 'historic', 'iconic', 'classic', 'heritage', 'famous'], icon: Landmark },
  'modern': { label: 'Modern & Contemporary', tags: ['modern', 'contemporary', 'new', 'innovative', 'fresh'], icon: Sparkle },
  'intimate': { label: 'Intimate & Small', tags: ['intimate', 'small', 'cozy', 'quiet', 'hidden_gem'], icon: Heart },
  'large': { label: 'Large Clubs', tags: ['large', 'big', 'spacious', 'concert', 'venue'], icon: Building2 },
  'speakeasy': { label: 'Speakeasy-Style', tags: ['speakeasy', 'secret', 'hidden', 'underground', 'prohibition'], icon: KeyRound },
  'restaurant': { label: 'Restaurant + Jazz', tags: ['restaurant', 'dining', 'dinner', 'food', 'supper_club'], icon: Wine },
};

const cinemaTypeConfig: Record<string, { label: string; tags: string[]; icon: any; isSpecial?: boolean }> = {
  'for-you': { label: 'For You', tags: [], icon: Heart, isSpecial: true },
  'historic': { label: 'Historic & Landmark', tags: ['historic', 'landmark', 'classic', 'neighborhood', 'boutique'], icon: Landmark },
  'arthouse': { label: 'Independent & Arthouse', tags: ['arthouse', 'indie', 'independent', 'experimental', 'avant_garde', 'auteur'], icon: Sparkle },
  'luxury': { label: 'Luxury & Premium', tags: ['luxury', 'premium', 'imax', 'dolby', '4dx', 'dine_in', 'gourmet'], icon: Gem },
  'multiplex': { label: 'Major Multiplex', tags: ['multiplex', 'mainstream', 'blockbuster', 'times_square'], icon: Building2 },
};

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}


const placeTypeLabels: Record<string, string> = {
  // Restaurants
  fine_dining: 'Fine Dining',
  mediterranean: 'Mediterranean',
  italian: 'Italian Restaurants',
  japanese: 'Japanese Restaurants',
  american: 'American Restaurants',
  mexican: 'Mexican & Latin',
  // Coffee & Cafes
  specialty_coffee: 'Specialty Coffee',
  bakery_cafe: 'Bakery Cafes',
  study_cafe: 'Study Spots',
  brunch_cafe: 'Brunch Cafes',
  matcha_tea: 'Matcha & Tea',
  rooftop_cafe: 'Rooftop Cafes',
  // Bars
  wine_bar: 'Wine Bars',
  cocktail_bar: 'Cocktail Bars',
  rooftop_bar: 'Rooftop Bars',
  speakeasy: 'Speakeasies',
  brewery: 'Beer & Breweries',
  sports_bar: 'Sports Bars',
  // Delis & Bodegas
  classic_deli: 'Classic Delis',
  bodega: 'Bodegas',
  sandwich_shop: 'Sandwich Shops',
  bagel_shop: 'Bagel Spots',
  // Shops
  boutique: 'Fashion Boutiques',
  vintage_shop: 'Vintage & Thrift',
  streetwear_shop: 'Sneakers & Streetwear',
  concept_store: 'Concept Stores',
  bookstore: 'Bookstores',
  record_store: 'Record Stores',
  home_design: 'Home & Design',
  design_object_store: 'Art & Design Objects',
  food_hall: 'Markets & Food Halls',
  farmers_market: 'Farmers Markets',
  popup_shop: 'Pop-up Shops',
  specialty_grocery: 'Specialty Grocers',
  wine_spirits_shop: 'Wine & Spirits Shops',
  florist: 'Florists',
  antique_shop: 'Antique Shops',
  gift_shop: 'Gift Shops',
  // Arts & Culture
  museum: 'Museums',
  gallery: 'Galleries',
  jazz_bar: 'Jazz Clubs',
  cinema: 'Cinemas',
  theatre: 'Theatre',
  comedy_club: 'Comedy Clubs',
  // Experiences & Events
  concert_venue: 'Concert Venues',
  festival: 'Festivals',
  popup_event: 'Pop-up Events',
  class_workshop: 'Workshops & Classes',
  tour: 'Tours',
  tasting_event: 'Food & Drink Events',
  party: 'Nightlife & Parties',
  activity_bar: 'Trivia & Karaoke',
  seasonal_event: 'Seasonal Events',
};

export default function Home() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const { currentUser } = useCurrentUser();
  const selectedCity = CITIES[0]; // NYC only
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(selectedCity.center);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const hasAutoDetected = useRef(false);
  
  const urlParams = new URLSearchParams(searchString);
  const museumTypeFilter = urlParams.get('museumType');
  const galleryTypeFilter = urlParams.get('galleryType');
  const jazzTypeFilter = urlParams.get('jazzType');
  const cinemaTypeFilter = urlParams.get('cinemaType');
  const [activeFilter, setActiveFilter] = useState<string | null>(museumTypeFilter);
  const [activeGalleryFilter, setActiveGalleryFilter] = useState<string | null>(galleryTypeFilter);
  const [activeJazzFilter, setActiveJazzFilter] = useState<string | null>(jazzTypeFilter);
  const [activeCinemaFilter, setActiveCinemaFilter] = useState<string | null>(cinemaTypeFilter);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [filterMode, setFilterMode] = useState<'museum' | 'gallery' | 'jazz' | 'cinema' | null>(
    cinemaTypeFilter ? 'cinema' : (jazzTypeFilter ? 'jazz' : (galleryTypeFilter ? 'gallery' : (museumTypeFilter ? 'museum' : null)))
  );
  
  // Category selector state
  const [showCategoryDrawer, setShowCategoryDrawer] = useState(false);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);

  // Close profile drawer when category drawer opens
  useEffect(() => {
    if (showCategoryDrawer) {
      setShowProfileDrawer(false);
    }
  }, [showCategoryDrawer]);

  // Auto-open category drawer after fresh login
  useEffect(() => {
    const justLoggedIn = sessionStorage.getItem("tailr_just_logged_in");
    if (justLoggedIn === "true" && currentUser) {
      // Small delay to let the page render first
      setTimeout(() => {
        setShowCategoryDrawer(true);
      }, 300);
      // Clear the flag so it doesn't show again on refresh
      sessionStorage.removeItem("tailr_just_logged_in");
    }
  }, [currentUser]);

  // ESC key to close drawers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showProfileDrawer) setShowProfileDrawer(false);
        if (showCategoryDrawer) {
          setShowCategoryDrawer(false);
          setSelectedCategory(null);
          setSelectedSubcategory(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showProfileDrawer, showCategoryDrawer]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPlaceType, setSelectedPlaceType] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<'museums' | 'galleries' | 'jazz' | 'cinema' | 'shops-fashion' | 'shops-books' | 'shops-home' | 'shops-food' | null>(null);

  useEffect(() => {
    if (museumTypeFilter) {
      setActiveFilter(museumTypeFilter);
      setFilterMode('museum');
    }
    if (galleryTypeFilter) {
      setActiveGalleryFilter(galleryTypeFilter);
      setFilterMode('gallery');
    }
    if (jazzTypeFilter) {
      setActiveJazzFilter(jazzTypeFilter);
      setFilterMode('jazz');
    }
    if (cinemaTypeFilter) {
      setActiveCinemaFilter(cinemaTypeFilter);
      setFilterMode('cinema');
    }
  }, [museumTypeFilter, galleryTypeFilter, jazzTypeFilter, cinemaTypeFilter]);

  const { data: places = [], isLoading } = usePlaces(selectedCity.id);
  const { data: savedPlacesData = [] } = useSavedPlaces(currentUser?.id || '');
  
  const savedPlaceIds = useMemo(() => {
    return new Set(savedPlacesData.map((sp: any) => sp.id));
  }, [savedPlacesData]);
  
  // Count only saved museums (not all saved places)
  const savedMuseumCount = useMemo(() => {
    return places.filter(place => 
      place.type === 'museum' && savedPlaceIds.has(place.id)
    ).length;
  }, [places, savedPlaceIds]);
  
  // Count saved galleries
  const savedGalleryCount = useMemo(() => {
    return places.filter(place => 
      place.type === 'gallery' && savedPlaceIds.has(place.id)
    ).length;
  }, [places, savedPlaceIds]);
  
  // Count saved jazz clubs
  const savedJazzCount = useMemo(() => {
    return places.filter(place => 
      place.type === 'jazz_bar' && savedPlaceIds.has(place.id)
    ).length;
  }, [places, savedPlaceIds]);
  
  // Count saved cinemas
  const savedCinemaCount = useMemo(() => {
    return places.filter(place => 
      place.type === 'cinema' && savedPlaceIds.has(place.id)
    ).length;
  }, [places, savedPlaceIds]);
  
  const communityStatsByType = useMemo(() => {
    const typeData = new Map<string, { totalWeightedRating: number; totalCount: number }>();
    places.forEach(place => {
      if (place.reviewCount && place.reviewCount > 0 && place.communityRating != null) {
        const existing = typeData.get(place.type) || { totalWeightedRating: 0, totalCount: 0 };
        typeData.set(place.type, {
          totalWeightedRating: existing.totalWeightedRating + place.communityRating * place.reviewCount,
          totalCount: existing.totalCount + place.reviewCount,
        });
      }
    });
    const result = new Map<string, { avgRating: number; count: number }>();
    typeData.forEach((data, type) => {
      result.set(type, { avgRating: data.totalWeightedRating / data.totalCount, count: data.totalCount });
    });
    return result;
  }, [places]);

  const filteredPlaces = useMemo(() => {
    // If a place type is selected (from category drawer), filter by type
    if (selectedPlaceType) {
      return places.filter(place => place.type === selectedPlaceType);
    }
    
    // If museum filter is active
    if (filterMode === 'museum' && activeFilter && museumTypeConfig[activeFilter]) {
      // Special "For You" filter - show saved museums
      if (activeFilter === 'for-you') {
        return places.filter(place => 
          place.type === 'museum' && savedPlaceIds.has(place.id)
        );
      }
      
      const config = museumTypeConfig[activeFilter];
      const filtered = places.filter(place => {
        if (place.type !== 'museum') return false;
        const placeTags = place.tags || [];
        return config.tags.some(tag => placeTags.includes(tag));
      });
      return filtered;
    }
    
    // If gallery filter is active
    if (filterMode === 'gallery' && activeGalleryFilter && galleryTypeConfig[activeGalleryFilter]) {
      // Special "For You" filter - show saved galleries
      if (activeGalleryFilter === 'for-you') {
        return places.filter(place => 
          place.type === 'gallery' && savedPlaceIds.has(place.id)
        );
      }
      
      const config = galleryTypeConfig[activeGalleryFilter];
      const filtered = places.filter(place => {
        if (place.type !== 'gallery') return false;
        const placeTags = place.tags || [];
        return config.tags.some(tag => placeTags.includes(tag));
      });
      return filtered;
    }
    
    // If jazz filter is active
    if (filterMode === 'jazz' && activeJazzFilter && jazzTypeConfig[activeJazzFilter]) {
      // Special "For You" filter - show saved jazz clubs
      if (activeJazzFilter === 'for-you') {
        return places.filter(place => 
          place.type === 'jazz_bar' && savedPlaceIds.has(place.id)
        );
      }
      
      const config = jazzTypeConfig[activeJazzFilter];
      const filtered = places.filter(place => {
        if (place.type !== 'jazz_bar') return false;
        const placeTags = place.tags || [];
        return config.tags.some(tag => placeTags.includes(tag));
      });
      return filtered;
    }
    
    // If cinema filter is active
    if (filterMode === 'cinema' && activeCinemaFilter && cinemaTypeConfig[activeCinemaFilter]) {
      // Special "For You" filter - show saved cinemas
      if (activeCinemaFilter === 'for-you') {
        return places.filter(place => 
          place.type === 'cinema' && savedPlaceIds.has(place.id)
        );
      }
      
      const config = cinemaTypeConfig[activeCinemaFilter];
      const filtered = places.filter(place => {
        if (place.type !== 'cinema') return false;
        const placeTags = place.tags || [];
        return config.tags.some(tag => placeTags.includes(tag));
      });
      return filtered;
    }
    
    return places;
  }, [places, activeFilter, activeGalleryFilter, activeJazzFilter, activeCinemaFilter, filterMode, savedPlaceIds, selectedPlaceType]);

  // Auto-pan map to show filtered museums/galleries/jazz/cinema
  useEffect(() => {
    if (activeFilter && filteredPlaces.length > 0) {
      const avgLat = filteredPlaces.reduce((sum, p) => sum + p.latitude, 0) / filteredPlaces.length;
      const avgLon = filteredPlaces.reduce((sum, p) => sum + p.longitude, 0) / filteredPlaces.length;
      setMapCenter([avgLat, avgLon]);
    }
  }, [activeFilter, filteredPlaces]);

  // Auto-pan map when a place type is selected (restaurants, bars, cafes, delis, etc.)
  useEffect(() => {
    if (selectedPlaceType && filteredPlaces.length > 0) {
      const avgLat = filteredPlaces.reduce((sum, p) => sum + p.latitude, 0) / filteredPlaces.length;
      const avgLon = filteredPlaces.reduce((sum, p) => sum + p.longitude, 0) / filteredPlaces.length;
      setMapCenter([avgLat, avgLon]);
    }
  }, [selectedPlaceType, filteredPlaces]);
  const { data: unreadData } = useUnreadCount(currentUser?.id || '');

  // Auto-detect location on first load - center map if user is in NYC area
  useEffect(() => {
    if (hasAutoDetected.current) return;
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setUserLocation([lat, lon]);
          
          // If user is near NYC (within 50km), center on their location
          const distanceToNYC = getDistance(lat, lon, selectedCity.center[0], selectedCity.center[1]);
          if (distanceToNYC < 50) {
            setMapCenter([lat, lon]);
          }
          hasAutoDetected.current = true;
        },
        (error) => {
          console.log('Geolocation error:', error.message);
          hasAutoDetected.current = true;
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    }
  }, []);

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    setMapCenter([place.latitude, place.longitude]);
  };

  const handleDirections = () => {
    if (selectedPlace) {
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.latitude},${selectedPlace.longitude}&travelmode=walking`;
      window.open(mapsUrl, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#fdfbf7]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#9B2335] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Tailr...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F8F6F3] flex flex-col">
      
      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        <div className="w-full h-full relative">
          {/* Header - Floating Glass Panel */}
          <div className="absolute top-4 left-4 right-4 z-10 space-y-3">
            {/* Top Row: Logo Left, Profile Right */}
            <div className="flex items-center justify-between">
              {/* Left: Logo */}
              <div className="bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-sm border border-black/5">
                <TailrLogo size="sm" />
              </div>
              
              {/* Right: Profile Avatar */}
              <button
                onClick={() => setShowProfileDrawer(true)}
                className="relative w-10 h-10 rounded-full overflow-hidden bg-white/80 backdrop-blur-md shadow-sm border border-black/5 transition-all hover:shadow-md"
                data-testid="button-profile-avatar"
              >
                {currentUser?.profileImageUrl ? (
                  <img src={getAvatarUrl(currentUser)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                )}
                {(unreadData?.count || 0) > 0 && (
                  <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#9B2335] rounded-full flex items-center justify-center border-2 border-white">
                    <span className="text-[8px] text-white font-bold">{unreadData?.count}</span>
                  </div>
                )}
              </button>
            </div>
            
            {/* Search Bar Row */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/search')}
                className="flex-1 flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-sm border border-black/5 transition-all hover:bg-white"
                data-testid="button-search"
              >
                <Search className="h-4 w-4 text-gray-400" />
                <span className="text-gray-400 text-sm">Where to next?</span>
              </button>
              
              {/* Tailor Your Vibe Button */}
              <button
                onClick={() => setShowCategoryDrawer(true)}
                className="flex items-center justify-center w-11 h-11 bg-[#9B2335] rounded-2xl shadow-sm transition-all hover:bg-[#8a1f2f]"
                data-testid="button-tailor-vibe"
              >
                <Wand2 className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>
          
          {/* Place Type Filter Banner */}
          {selectedPlaceType && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-32 left-4 right-4 z-20"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-black/5 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {(['restaurant','bar','cafe','fine_dining','italian','japanese','american','mexican','mediterranean','specialty_coffee','bakery_cafe','study_cafe','brunch_cafe','matcha_tea','rooftop_cafe','wine_bar','cocktail_bar','rooftop_bar','speakeasy','brewery','sports_bar','classic_deli','bodega','sandwich_shop','bagel_shop'].includes(selectedPlaceType!) && <UtensilsCrossed className="h-5 w-5 icon-burgundy" />)}
                  {(['boutique','vintage_shop','streetwear_shop','concept_store','bookstore','record_store','home_design','design_object_store','food_hall','farmers_market','popup_shop','specialty_grocery','wine_spirits_shop','florist','antique_shop','gift_shop'].includes(selectedPlaceType!) && <ShoppingBag className="h-5 w-5 icon-burgundy" />)}
                  {(['museum','gallery','jazz_bar','cinema','theatre','comedy_club','concert_venue','festival','popup_event','class_workshop','tour','tasting_event','party','activity_bar','seasonal_event'].includes(selectedPlaceType!) && <Palette className="h-5 w-5 icon-burgundy" />)}
                  <div className="text-left">
                    <p className="text-xs text-gray-500">Showing</p>
                    <p className="text-sm font-medium text-gray-800">
                      {placeTypeLabels[selectedPlaceType!] ?? selectedPlaceType}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPlaceType(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  data-testid="clear-type-filter"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </motion.div>
          )}
          
          {/* Museum Filter Banner - Expandable */}
          {!selectedPlaceType && filterMode === 'museum' && activeFilter && museumTypeConfig[activeFilter] && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-32 left-4 right-4 z-20"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-black/5 overflow-hidden">
                {/* Header - Always visible */}
                <div className="w-full px-4 py-3 flex items-center justify-between">
                  <div 
                    onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                    className="flex items-center gap-3 cursor-pointer flex-1 hover:opacity-80 transition-opacity"
                    data-testid="toggle-filter-expand"
                  >
                    {(() => {
                      const FilterIcon = museumTypeConfig[activeFilter].icon;
                      return <FilterIcon className="h-5 w-5 icon-burgundy" />;
                    })()}
                    <div className="text-left">
                      <p className="text-xs text-gray-500">Showing Museums</p>
                      <p className="text-sm font-medium text-gray-800">{museumTypeConfig[activeFilter].label}</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
                  </div>
                  <button
                    onClick={() => {
                      setActiveFilter(null);
                      setFilterMode(null);
                      setIsFilterExpanded(false);
                      navigate('/home');
                    }}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors ml-2"
                    data-testid="clear-filter"
                  >
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                
                {/* Expandable subcategory list */}
                <AnimatePresence>
                  {isFilterExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(museumTypeConfig)
                            .filter(([key]) => key !== 'for-you')
                            .map(([key, config]) => {
                              const Icon = config.icon;
                              const isActive = activeFilter === key;
                              return (
                                <button
                                  key={key}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setActiveFilter(key);
                                    setIsFilterExpanded(false);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all ${
                                    isActive 
                                      ? 'bg-[#9B2335] text-white' 
                                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                  }`}
                                  data-testid={`filter-option-${key}`}
                                >
                                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-white' : 'icon-burgundy-subtle'}`} />
                                  <span className="text-xs font-medium truncate">{config.label}</span>
                                </button>
                              );
                            })}
                        </div>
                        
                        {/* For You - Full width at bottom */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveFilter('for-you');
                            setIsFilterExpanded(false);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-3 px-4 py-4 rounded-xl text-center transition-all ${
                            activeFilter === 'for-you'
                              ? 'bg-[#9B2335] text-white'
                              : 'bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] hover:from-rose-100 hover:to-pink-100 border border-[#9B2335]/20'
                          }`}
                          data-testid="filter-option-for-you"
                        >
                          <Heart className={`h-5 w-5 ${activeFilter === 'for-you' ? 'text-white fill-white' : 'icon-burgundy-gradient'}`} />
                          <span className="text-sm font-semibold">For You</span>
                          <span className={`text-xs ${activeFilter === 'for-you' ? 'text-white/80' : 'text-[#9B2335]/60'}`}>
                            ({savedMuseumCount} saved)
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
          
          {/* Gallery Filter Banner - Expandable */}
          {!selectedPlaceType && filterMode === 'gallery' && activeGalleryFilter && galleryTypeConfig[activeGalleryFilter] && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-32 left-4 right-4 z-20"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-black/5 overflow-hidden">
                {/* Header - Always visible */}
                <div className="w-full px-4 py-3 flex items-center justify-between">
                  <div 
                    onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                    className="flex items-center gap-3 cursor-pointer flex-1 hover:opacity-80 transition-opacity"
                    data-testid="toggle-gallery-filter-expand"
                  >
                    {(() => {
                      const FilterIcon = galleryTypeConfig[activeGalleryFilter].icon;
                      return <FilterIcon className="h-5 w-5 icon-burgundy" />;
                    })()}
                    <div className="text-left">
                      <p className="text-xs text-gray-500">Showing Galleries</p>
                      <p className="text-sm font-medium text-gray-800">{galleryTypeConfig[activeGalleryFilter].label}</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
                  </div>
                  <button
                    onClick={() => {
                      setActiveGalleryFilter(null);
                      setFilterMode(null);
                      setIsFilterExpanded(false);
                      navigate('/home');
                    }}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors ml-2"
                    data-testid="clear-gallery-filter"
                  >
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                
                {/* Expandable subcategory list */}
                <AnimatePresence>
                  {isFilterExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(galleryTypeConfig)
                            .filter(([key]) => key !== 'for-you')
                            .map(([key, config]) => {
                              const Icon = config.icon;
                              const isActive = activeGalleryFilter === key;
                              return (
                                <button
                                  key={key}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setActiveGalleryFilter(key);
                                    setIsFilterExpanded(false);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all ${
                                    isActive 
                                      ? 'bg-[#9B2335] text-white' 
                                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                  }`}
                                  data-testid={`gallery-filter-option-${key}`}
                                >
                                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-white' : 'icon-burgundy-subtle'}`} />
                                  <span className="text-xs font-medium truncate">{config.label}</span>
                                </button>
                              );
                            })}
                        </div>
                        
                        {/* For You - Full width at bottom */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveGalleryFilter('for-you');
                            setIsFilterExpanded(false);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-3 px-4 py-4 rounded-xl text-center transition-all ${
                            activeGalleryFilter === 'for-you'
                              ? 'bg-[#9B2335] text-white'
                              : 'bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] hover:from-rose-100 hover:to-pink-100 border border-[#9B2335]/20'
                          }`}
                          data-testid="gallery-filter-option-for-you"
                        >
                          <Heart className={`h-5 w-5 ${activeGalleryFilter === 'for-you' ? 'text-white fill-white' : 'icon-burgundy-gradient'}`} />
                          <span className="text-sm font-semibold">For You</span>
                          <span className={`text-xs ${activeGalleryFilter === 'for-you' ? 'text-white/80' : 'text-[#9B2335]/60'}`}>
                            ({savedGalleryCount} saved)
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* Jazz Filter Bar */}
          {!selectedPlaceType && filterMode === 'jazz' && activeJazzFilter && jazzTypeConfig[activeJazzFilter] && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-32 left-4 right-4 z-20"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-black/5 overflow-hidden">
                {/* Header - Always visible */}
                <div className="w-full px-4 py-3 flex items-center justify-between">
                  <div 
                    onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                    className="flex items-center gap-3 cursor-pointer flex-1 hover:opacity-80 transition-opacity"
                    data-testid="toggle-jazz-filter-expand"
                  >
                    {(() => {
                      const FilterIcon = jazzTypeConfig[activeJazzFilter].icon;
                      return <FilterIcon className="h-5 w-5 icon-burgundy" />;
                    })()}
                    <div className="text-left">
                      <p className="text-xs text-gray-500">Showing Jazz Clubs</p>
                      <p className="text-sm font-medium text-gray-800">{jazzTypeConfig[activeJazzFilter].label}</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
                  </div>
                  <button
                    onClick={() => {
                      setActiveJazzFilter(null);
                      setFilterMode(null);
                      setIsFilterExpanded(false);
                      navigate('/home');
                    }}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors ml-2"
                    data-testid="clear-jazz-filter"
                  >
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                
                {/* Expandable subcategory list */}
                <AnimatePresence>
                  {isFilterExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(jazzTypeConfig)
                            .filter(([key]) => key !== 'for-you')
                            .map(([key, config]) => {
                              const Icon = config.icon;
                              const isActive = activeJazzFilter === key;
                              return (
                                <button
                                  key={key}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setActiveJazzFilter(key);
                                    setIsFilterExpanded(false);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all ${
                                    isActive 
                                      ? 'bg-[#9B2335] text-white' 
                                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                  }`}
                                  data-testid={`jazz-filter-option-${key}`}
                                >
                                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-white' : 'icon-burgundy-subtle'}`} />
                                  <span className="text-xs font-medium truncate">{config.label}</span>
                                </button>
                              );
                            })}
                        </div>
                        
                        {/* For You - Full width at bottom */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveJazzFilter('for-you');
                            setIsFilterExpanded(false);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-3 px-4 py-4 rounded-xl text-center transition-all ${
                            activeJazzFilter === 'for-you'
                              ? 'bg-[#9B2335] text-white'
                              : 'bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] hover:from-rose-100 hover:to-pink-100 border border-[#9B2335]/20'
                          }`}
                          data-testid="jazz-filter-option-for-you"
                        >
                          <Heart className={`h-5 w-5 ${activeJazzFilter === 'for-you' ? 'text-white fill-white' : 'icon-burgundy-gradient'}`} />
                          <span className="text-sm font-semibold">For You</span>
                          <span className={`text-xs ${activeJazzFilter === 'for-you' ? 'text-white/80' : 'text-[#9B2335]/60'}`}>
                            ({savedJazzCount} saved)
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* Cinema Filter Bar */}
          {!selectedPlaceType && filterMode === 'cinema' && activeCinemaFilter && cinemaTypeConfig[activeCinemaFilter] && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-32 left-4 right-4 z-20"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-black/5 overflow-hidden">
                {/* Header - Always visible */}
                <div className="w-full px-4 py-3 flex items-center justify-between">
                  <div 
                    onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                    className="flex items-center gap-3 cursor-pointer flex-1 hover:opacity-80 transition-opacity"
                    data-testid="toggle-cinema-filter-expand"
                  >
                    {(() => {
                      const FilterIcon = cinemaTypeConfig[activeCinemaFilter].icon;
                      return <FilterIcon className="h-5 w-5 icon-burgundy" />;
                    })()}
                    <div className="text-left">
                      <p className="text-xs text-gray-500">Showing Cinemas</p>
                      <p className="text-sm font-medium text-gray-800">{cinemaTypeConfig[activeCinemaFilter].label}</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
                  </div>
                  <button
                    onClick={() => {
                      setActiveCinemaFilter(null);
                      setFilterMode(null);
                      setIsFilterExpanded(false);
                      navigate('/home');
                    }}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors ml-2"
                    data-testid="clear-cinema-filter"
                  >
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                
                {/* Expandable subcategory list */}
                <AnimatePresence>
                  {isFilterExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(cinemaTypeConfig)
                            .filter(([key]) => key !== 'for-you')
                            .map(([key, config]) => {
                              const Icon = config.icon;
                              const isActive = activeCinemaFilter === key;
                              return (
                                <button
                                  key={key}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setActiveCinemaFilter(key);
                                    setIsFilterExpanded(false);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all ${
                                    isActive 
                                      ? 'bg-[#9B2335] text-white' 
                                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                  }`}
                                  data-testid={`cinema-filter-option-${key}`}
                                >
                                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-white' : 'icon-burgundy-subtle'}`} />
                                  <span className="text-xs font-medium truncate">{config.label}</span>
                                </button>
                              );
                            })}
                        </div>
                        
                        {/* For You - Full width at bottom */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveCinemaFilter('for-you');
                            setIsFilterExpanded(false);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-3 px-4 py-4 rounded-xl text-center transition-all ${
                            activeCinemaFilter === 'for-you'
                              ? 'bg-[#9B2335] text-white'
                              : 'bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] hover:from-rose-100 hover:to-pink-100 border border-[#9B2335]/20'
                          }`}
                          data-testid="cinema-filter-option-for-you"
                        >
                          <Heart className={`h-5 w-5 ${activeCinemaFilter === 'for-you' ? 'text-white fill-white' : 'icon-burgundy-gradient'}`} />
                          <span className="text-sm font-semibold">For You</span>
                          <span className={`text-xs ${activeCinemaFilter === 'for-you' ? 'text-white/80' : 'text-[#9B2335]/60'}`}>
                            ({savedCinemaCount} saved)
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
          
          <MapView 
            places={filteredPlaces}
            selectedPlaceId={selectedPlace?.id}
            onSelectPlace={handlePlaceSelect}
            center={mapCenter}
          />
          
          {/* Hide Personal Assistant when category or profile drawer is open */}
          {!showCategoryDrawer && !showProfileDrawer && (
            <ChatInterface 
              onPlaceSelect={handlePlaceSelect} 
              places={filteredPlaces}
            />
          )}
        </div>
      </div>

      {/* Bottom Navigation Bar - Glass Effect */}
      <div className="absolute bottom-4 left-4 right-4 h-[72px] bg-white/70 backdrop-blur-xl z-50 shadow-[0_4px_20px_rgba(0,0,0,0.1)] rounded-[28px] border border-white/50">
        <div className="absolute inset-0 flex items-center justify-around px-4">
          {/* Explore */}
          <button 
            onClick={() => {}}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-explore"
          >
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <MapIcon className="h-5 w-5 text-gray-600 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-600">Explore</span>
          </button>
          
          {/* My Places */}
          <button 
            onClick={() => navigate('/my-places')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-my-places"
          >
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <Bookmark className="h-5 w-5 text-gray-600 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-600">My Places</span>
          </button>
          
          {/* Center Plus Button - Floating */}
          <button 
            onClick={() => setShowSuggestModal(true)}
            className="flex flex-col items-center justify-center -mt-8"
            data-testid="nav-suggest"
          >
            <div className="w-14 h-14 bg-[#9B2335] rounded-full flex items-center justify-center shadow-lg shadow-[#9B2335]/30">
              <PlusCircle className="h-7 w-7 text-white stroke-[1.5px]" />
            </div>
          </button>
          
          {/* Feed */}
          <button 
            onClick={() => navigate('/feed')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-feed"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <Heart className="h-5 w-5 text-gray-400 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-400">Feed</span>
          </button>
          
          {/* Games */}
          <button 
            onClick={() => navigate('/games')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-games"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <Gamepad2 className="h-5 w-5 text-gray-400 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-400">Games</span>
          </button>
        </div>
      </div>

      {/* Place Detail Overlay (Bottom Sheet Style) */}
      <AnimatePresence>
        {selectedPlace && (
          <PlaceDetailSheet 
            place={selectedPlace} 
            onClose={() => setSelectedPlace(null)}
            onDirections={handleDirections}
            onCheckin={() => navigate('/checkin')}
            savedPlaceIds={savedPlaceIds}
          />
        )}
      </AnimatePresence>

      <SuggestPlaceModal isOpen={showSuggestModal} onClose={() => setShowSuggestModal(false)} />
      
      {/* Category Selector Drawer */}
      <AnimatePresence>
        {showCategoryDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowCategoryDrawer(false);
                setSelectedCategory(null);
                setSelectedSubcategory(null);
              }}
              className="fixed inset-0 bg-black/40 z-50"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed bottom-0 left-0 right-0 bg-[#fdfbf7] rounded-t-3xl z-50 max-h-[85vh] flex flex-col"
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
                <div className="w-10 h-1 bg-gray-300 rounded-full" />
              </div>
              
              <div className="px-6 pb-8 overflow-y-auto flex-1 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
                {/* Header - Onboarding Style */}
                <div className="text-center mb-6">
                  {/* Pill Badge */}
                  {selectedSubcategory === 'museums' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <Landmark className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Museums</span>
                    </div>
                  )}
                  {selectedSubcategory === 'galleries' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <Frame className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Galleries</span>
                    </div>
                  )}
                  {selectedSubcategory === 'jazz' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <Music className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Jazz Clubs</span>
                    </div>
                  )}
                  {selectedSubcategory === 'shops-fashion' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <ShoppingBag className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Fashion</span>
                    </div>
                  )}
                  {selectedSubcategory === 'shops-books' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <BookOpen className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Books & Culture</span>
                    </div>
                  )}
                  {selectedSubcategory === 'shops-home' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <HomeIcon className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Home & Living</span>
                    </div>
                  )}
                  {selectedSubcategory === 'shops-food' && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      <UtensilsCrossed className="h-4 w-4 icon-burgundy" />
                      <span className="text-sm font-medium text-[#9B2335]">Food & Markets</span>
                    </div>
                  )}
                  {selectedCategory && !selectedSubcategory && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                      {categories.find(c => c.id === selectedCategory)?.icon && (
                        <>
                          {(() => {
                            const Icon = categories.find(c => c.id === selectedCategory)?.icon;
                            return Icon ? <Icon className="h-4 w-4 icon-burgundy" /> : null;
                          })()}
                        </>
                      )}
                      <span className="text-sm font-medium text-[#9B2335]">
                        {categories.find(c => c.id === selectedCategory)?.label}
                      </span>
                    </div>
                  )}
                  
                  {/* Heading */}
                  <h1 className="text-2xl font-display font-bold text-gray-800 leading-snug">
                    {selectedSubcategory === 'museums' ? (
                      <>What kind of museum<br /><span className="text-[#9B2335]">are you looking for?</span></>
                    ) : selectedSubcategory === 'galleries' ? (
                      <>What kind of gallery<br /><span className="text-[#9B2335]">are you looking for?</span></>
                    ) : selectedSubcategory === 'jazz' ? (
                      <>What kind of Jazz Club<br /><span className="text-[#9B2335]">are you looking for?</span></>
                    ) : selectedSubcategory === 'shops-fashion' ? (
                      <>What's your <span className="text-[#9B2335]">style today?</span></>
                    ) : selectedSubcategory === 'shops-books' ? (
                      <>What are you <span className="text-[#9B2335]">exploring today?</span></>
                    ) : selectedSubcategory === 'shops-home' ? (
                      <>What are you <span className="text-[#9B2335]">looking for?</span></>
                    ) : selectedSubcategory === 'shops-food' ? (
                      <>What are you <span className="text-[#9B2335]">shopping for?</span></>
                    ) : selectedCategory ? (
                      <>What are you <span className="text-[#9B2335]">in the mood for?</span></>
                    ) : (
                      <>Let Tailr guide you —<br /><span className="text-[#9B2335]">what do you need today?</span></>
                    )}
                  </h1>
                </div>
                
                {/* Category Grid */}
                {!selectedCategory && (
                  <div className="grid grid-cols-2 gap-3">
                    {categories.map((category) => {
                      const Icon = category.icon;
                      return (
                        <button
                          key={category.id}
                          onClick={() => {
                            const hasGrid = ['eat-drink', 'arts-culture', 'shops-boutiques', 'experiences-events'].includes(category.id);
                            if (hasGrid || subcategories[category.id]?.length) {
                              setSelectedCategory(category.id);
                            } else {
                              // For categories without subcategories, apply filter directly
                              setSelectedPlaceType(null);
                              setActiveFilter(null);
                              setShowCategoryDrawer(false);
                            }
                          }}
                          className="p-5 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md border border-gray-100"
                          data-testid={`drawer-category-${category.id}`}
                        >
                          <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center bg-gray-50">
                            <Icon className="h-6 w-6 text-[#9B2335]" />
                          </div>
                          <span className="text-sm font-medium text-gray-700">{category.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                
                {/* Arts & Culture - Large Rectangular Cards */}
                {selectedCategory === 'arts-culture' && !selectedSubcategory && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* Museums */}
                    <button
                      onClick={() => setSelectedSubcategory('museums')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-amber-100/50 hover:border-amber-200 group overflow-hidden"
                      data-testid="drawer-subcategory-museums"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Landmark className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Museums</span>
                      <span className="text-[10px] text-gray-500 mt-0.5">51 venues</span>
                    </button>

                    {/* Galleries */}
                    <button
                      onClick={() => setSelectedSubcategory('galleries')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-rose-100/50 hover:border-rose-200 group overflow-hidden"
                      data-testid="drawer-subcategory-galleries"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Frame className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Galleries</span>
                      <span className="text-[10px] text-gray-500 mt-0.5">80 venues</span>
                    </button>

                    {/* Jazz Clubs */}
                    <button
                      onClick={() => setSelectedSubcategory('jazz')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-violet-100/50 hover:border-violet-200 group overflow-hidden"
                      data-testid="drawer-subcategory-jazz"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Music className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Jazz Clubs</span>
                      <span className="text-[10px] text-gray-500 mt-0.5">30 venues</span>
                    </button>

                    {/* Films & Cinema */}
                    <button
                      onClick={() => setSelectedSubcategory('cinema')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-sky-100/50 hover:border-sky-200 group overflow-hidden"
                      data-testid="drawer-subcategory-cinema"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Film className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Films & Cinema</span>
                      <span className="text-[10px] text-gray-500 mt-0.5">30 venues</span>
                    </button>
                  </div>
                )}

                {/* Eat & Drink — Card Grid Style */}
                {selectedCategory === 'eat-drink' && !selectedSubcategory && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* Restaurants */}
                    <button
                      onClick={() => setSelectedSubcategory('eat-restaurants')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-amber-100/50 hover:border-amber-200 group overflow-hidden"
                      data-testid="drawer-subcategory-restaurant"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <UtensilsCrossed className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Restaurants</span>
                    </button>

                    {/* Coffee & Cafes */}
                    <button
                      onClick={() => setSelectedSubcategory('eat-cafes')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-stone-50 to-amber-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-stone-100/50 hover:border-stone-200 group overflow-hidden"
                      data-testid="drawer-subcategory-cafe"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Coffee className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Coffee & Cafes</span>
                    </button>

                    {/* Bars */}
                    <button
                      onClick={() => setSelectedSubcategory('eat-bars')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-violet-100/50 hover:border-violet-200 group overflow-hidden"
                      data-testid="drawer-subcategory-bar"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Wine className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Bars</span>
                    </button>

                    {/* Delis & Bodegas */}
                    <button
                      onClick={() => setSelectedSubcategory('eat-delis')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-emerald-100/50 hover:border-emerald-200 group overflow-hidden"
                      data-testid="drawer-subcategory-deli"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <ShoppingBag className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Delis & Bodegas</span>
                    </button>
                  </div>
                )}

                {/* Shops & Boutiques — Card Grid Style */}
                {selectedCategory === 'shops-boutiques' && !selectedSubcategory && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* Fashion */}
                    <button
                      onClick={() => setSelectedSubcategory('shops-fashion')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-rose-100/50 hover:border-rose-200 group overflow-hidden"
                      data-testid="drawer-subcategory-shops-fashion"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <ShoppingBag className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Fashion</span>
                    </button>

                    {/* Books & Culture */}
                    <button
                      onClick={() => setSelectedSubcategory('shops-books')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-stone-50 to-amber-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-stone-100/50 hover:border-stone-200 group overflow-hidden"
                      data-testid="drawer-subcategory-shops-books"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <BookOpen className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Books & Culture</span>
                    </button>

                    {/* Home & Living */}
                    <button
                      onClick={() => setSelectedSubcategory('shops-home')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-emerald-100/50 hover:border-emerald-200 group overflow-hidden"
                      data-testid="drawer-subcategory-shops-home"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <HomeIcon className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Home & Living</span>
                    </button>

                    {/* Food & Markets */}
                    <button
                      onClick={() => setSelectedSubcategory('shops-food')}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-amber-100/50 hover:border-amber-200 group overflow-hidden"
                      data-testid="drawer-subcategory-shops-food"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <UtensilsCrossed className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Food & Markets</span>
                    </button>
                  </div>
                )}

                {/* Experiences & Events — Card Grid Style */}
                {selectedCategory === 'experiences-events' && !selectedSubcategory && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* Live Music */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('concert_venue');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-violet-100/50 hover:border-violet-200 group overflow-hidden"
                      data-testid="drawer-subcategory-concerts"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Music className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Live Music</span>
                    </button>

                    {/* Comedy */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('comedy_club');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-amber-100/50 hover:border-amber-200 group overflow-hidden"
                      data-testid="drawer-subcategory-comedy"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Mic className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Comedy</span>
                    </button>

                    {/* Theatre */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('theatre');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-rose-100/50 hover:border-rose-200 group overflow-hidden"
                      data-testid="drawer-subcategory-theatre"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Theater className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Theatre</span>
                    </button>

                    {/* Nightlife */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('party');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-sky-100/50 hover:border-sky-200 group overflow-hidden"
                      data-testid="drawer-subcategory-nightlife"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Zap className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Nightlife</span>
                    </button>

                    {/* Workshops & Classes */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('class_workshop');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-emerald-100/50 hover:border-emerald-200 group overflow-hidden"
                      data-testid="drawer-subcategory-classes"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <BookOpen className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Workshops & Classes</span>
                    </button>

                    {/* Food & Drink Events */}
                    <button
                      onClick={() => {
                        setSelectedPlaceType('tasting_event');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setFilterMode(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="relative h-32 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border border-orange-100/50 hover:border-orange-200 group overflow-hidden"
                      data-testid="drawer-subcategory-tastings"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-14 h-14 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                        <Wine className="h-7 w-7 icon-burgundy-bold" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">Food & Drink Events</span>
                    </button>
                  </div>
                )}

                {/* Other Subcategory Lists - Pill Style */}
                {selectedCategory && selectedCategory !== 'arts-culture' && selectedCategory !== 'eat-drink' && selectedCategory !== 'shops-boutiques' && selectedCategory !== 'experiences-events' && subcategories[selectedCategory] && !selectedSubcategory && (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {subcategories[selectedCategory].map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => {
                          setSelectedPlaceType(sub.placeType || null);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                        }}
                        className="px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 bg-white text-gray-700 border border-gray-200 hover:border-gray-300"
                        data-testid={`drawer-subcategory-${sub.id}`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Restaurants Sub-selector */}
                {selectedSubcategory === 'eat-restaurants' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'fine-dining', label: 'Fine Dining', icon: ChefHat, placeType: 'fine_dining', gradient: 'from-amber-50 to-yellow-50', border: 'border-amber-100/50' },
                      { id: 'mediterranean', label: 'Mediterranean', icon: Globe, placeType: 'mediterranean', gradient: 'from-sky-50 to-cyan-50', border: 'border-sky-100/50' },
                      { id: 'italian', label: 'Italian', icon: Pizza, placeType: 'italian', gradient: 'from-red-50 to-orange-50', border: 'border-red-100/50' },
                      { id: 'japanese', label: 'Japanese & Sushi', icon: Leaf, placeType: 'japanese', gradient: 'from-emerald-50 to-teal-50', border: 'border-emerald-100/50' },
                      { id: 'american', label: 'American', icon: Flame, placeType: 'american', gradient: 'from-orange-50 to-amber-50', border: 'border-orange-100/50' },
                      { id: 'mexican', label: 'Mexican & Latin', icon: Sun, placeType: 'mexican', gradient: 'from-yellow-50 to-lime-50', border: 'border-yellow-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-eat-restaurant-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Coffee & Cafes Sub-selector */}
                {selectedSubcategory === 'eat-cafes' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'specialty-coffee', label: 'Specialty Coffee', icon: Coffee, placeType: 'specialty_coffee', gradient: 'from-stone-50 to-amber-50', border: 'border-stone-100/50' },
                      { id: 'bakery-cafe', label: 'Bakery Cafes', icon: Sparkles, placeType: 'bakery_cafe', gradient: 'from-pink-50 to-rose-50', border: 'border-pink-100/50' },
                      { id: 'study-cafe', label: 'Study Spots', icon: BookOpen, placeType: 'study_cafe', gradient: 'from-sky-50 to-blue-50', border: 'border-sky-100/50' },
                      { id: 'brunch-cafe', label: 'Brunch Cafes', icon: Sun, placeType: 'brunch_cafe', gradient: 'from-yellow-50 to-amber-50', border: 'border-yellow-100/50' },
                      { id: 'matcha-tea', label: 'Matcha & Tea', icon: Leaf, placeType: 'matcha_tea', gradient: 'from-emerald-50 to-green-50', border: 'border-emerald-100/50' },
                      { id: 'rooftop-cafe', label: 'Rooftop Cafes', icon: Building2, placeType: 'rooftop_cafe', gradient: 'from-violet-50 to-purple-50', border: 'border-violet-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-eat-cafe-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Bars Sub-selector */}
                {selectedSubcategory === 'eat-bars' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'wine-bar', label: 'Wine Bars', icon: Wine, placeType: 'wine_bar', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                      { id: 'cocktail-bar', label: 'Cocktail Bars', icon: GlassWater, placeType: 'cocktail_bar', gradient: 'from-violet-50 to-purple-50', border: 'border-violet-100/50' },
                      { id: 'rooftop-bar', label: 'Rooftop Bars', icon: Building2, placeType: 'rooftop_bar', gradient: 'from-sky-50 to-blue-50', border: 'border-sky-100/50' },
                      { id: 'speakeasy', label: 'Speakeasies', icon: Gem, placeType: 'speakeasy', gradient: 'from-stone-50 to-slate-50', border: 'border-stone-100/50' },
                      { id: 'brewery', label: 'Beer & Breweries', icon: Beer, placeType: 'brewery', gradient: 'from-amber-50 to-yellow-50', border: 'border-amber-100/50' },
                      { id: 'sports-bar', label: 'Sports Bars', icon: Gamepad2, placeType: 'sports_bar', gradient: 'from-emerald-50 to-green-50', border: 'border-emerald-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-eat-bar-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Delis & Bodegas Sub-selector */}
                {selectedSubcategory === 'eat-delis' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'classic-deli', label: 'Classic Delis', icon: Sandwich, placeType: 'classic_deli', gradient: 'from-amber-50 to-orange-50', border: 'border-amber-100/50' },
                      { id: 'bodega', label: 'Bodegas', icon: ShoppingBag, placeType: 'bodega', gradient: 'from-emerald-50 to-green-50', border: 'border-emerald-100/50' },
                      { id: 'sandwich-shop', label: 'Sandwich Shops', icon: UtensilsCrossed, placeType: 'sandwich_shop', gradient: 'from-stone-50 to-amber-50', border: 'border-stone-100/50' },
                      { id: 'bagel-shop', label: 'Bagel Spots', icon: Sparkle, placeType: 'bagel_shop', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-eat-deli-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Fashion Sub-selector */}
                {selectedSubcategory === 'shops-fashion' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'boutique', label: 'Boutiques', icon: ShoppingBag, placeType: 'boutique', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                      { id: 'vintage-shop', label: 'Vintage & Thrift', icon: Sparkle, placeType: 'vintage_shop', gradient: 'from-amber-50 to-yellow-50', border: 'border-amber-100/50' },
                      { id: 'streetwear-shop', label: 'Streetwear & Sneakers', icon: Star, placeType: 'streetwear_shop', gradient: 'from-violet-50 to-purple-50', border: 'border-violet-100/50' },
                      { id: 'concept-store', label: 'Concept Stores', icon: Gem, placeType: 'concept_store', gradient: 'from-stone-50 to-slate-50', border: 'border-stone-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-shop-fashion-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Books & Culture Sub-selector */}
                {selectedSubcategory === 'shops-books' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'bookstore', label: 'Bookstores', icon: BookOpen, placeType: 'bookstore', gradient: 'from-stone-50 to-amber-50', border: 'border-stone-100/50' },
                      { id: 'record-store', label: 'Record Stores', icon: Music, placeType: 'record_store', gradient: 'from-violet-50 to-purple-50', border: 'border-violet-100/50' },
                      { id: 'design-object-store', label: 'Art & Design Objects', icon: Palette, placeType: 'design_object_store', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                      { id: 'popup-shop', label: 'Pop-up Shops', icon: Calendar, placeType: 'popup_shop', gradient: 'from-sky-50 to-blue-50', border: 'border-sky-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-shop-books-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Home & Living Sub-selector */}
                {selectedSubcategory === 'shops-home' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'home-design', label: 'Home & Design', icon: HomeIcon, placeType: 'home_design', gradient: 'from-emerald-50 to-green-50', border: 'border-emerald-100/50' },
                      { id: 'florist', label: 'Florists', icon: Leaf, placeType: 'florist', gradient: 'from-lime-50 to-emerald-50', border: 'border-lime-100/50' },
                      { id: 'antique-shop', label: 'Antique Shops', icon: Sparkles, placeType: 'antique_shop', gradient: 'from-amber-50 to-orange-50', border: 'border-amber-100/50' },
                      { id: 'gift-shop', label: 'Gift Shops', icon: Heart, placeType: 'gift_shop', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-shop-home-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Food & Markets Sub-selector */}
                {selectedSubcategory === 'shops-food' && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'food-hall', label: 'Food Halls', icon: UtensilsCrossed, placeType: 'food_hall', gradient: 'from-amber-50 to-orange-50', border: 'border-amber-100/50' },
                      { id: 'farmers-market', label: 'Farmers Markets', icon: Sun, placeType: 'farmers_market', gradient: 'from-lime-50 to-green-50', border: 'border-lime-100/50' },
                      { id: 'specialty-grocery', label: 'Specialty Grocers', icon: Globe, placeType: 'specialty_grocery', gradient: 'from-emerald-50 to-teal-50', border: 'border-emerald-100/50' },
                      { id: 'wine-spirits-shop', label: 'Wine & Spirits', icon: Wine, placeType: 'wine_spirits_shop', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-100/50' },
                    ].map(({ id, label, icon: Icon, placeType, gradient, border }) => (
                      <button
                        key={id}
                        onClick={() => {
                          setSelectedPlaceType(placeType);
                          setActiveFilter(null);
                          setActiveGalleryFilter(null);
                          setActiveJazzFilter(null);
                          setActiveCinemaFilter(null);
                          setFilterMode(null);
                          setShowCategoryDrawer(false);
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                        }}
                        className={`relative h-28 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg border ${border} group overflow-hidden`}
                        data-testid={`drawer-shop-food-${id}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="w-11 h-11 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform">
                          <Icon className="h-5 w-5 icon-burgundy-bold" />
                        </div>
                        <span className="text-xs font-semibold text-gray-800 text-center leading-tight">{label}</span>
                        {communityStatsByType.get(placeType) && (
                          <div className="flex items-center gap-0.5 mt-1" data-testid={`type-rating-${placeType}`}>
                            <Star className="h-2.5 w-2.5 text-[#9B2335] fill-[#9B2335]" />
                            <span className="text-[9px] text-gray-600">{communityStatsByType.get(placeType)!.avgRating.toFixed(1)} ({communityStatsByType.get(placeType)!.count})</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Museum Type Selector */}
                {selectedSubcategory === 'museums' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(museumTypeConfig)
                        .filter(([key]) => key !== 'for-you')
                        .map(([key, config]) => {
                          const Icon = config.icon;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setFilterMode('museum');
                                setActiveFilter(key);
                                setActiveGalleryFilter(null);
                                setActiveJazzFilter(null);
                                setActiveCinemaFilter(null);
                                setSelectedPlaceType(null);
                                setShowCategoryDrawer(false);
                                setSelectedCategory(null);
                                setSelectedSubcategory(null);
                              }}
                              className="p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md border border-gray-100"
                              data-testid={`drawer-museum-type-${key}`}
                            >
                              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center bg-gray-50">
                                <Icon className="h-5 w-5 icon-burgundy-bold" />
                              </div>
                              <span className="text-xs font-medium text-gray-700 leading-tight">{config.label}</span>
                            </button>
                          );
                        })}
                    </div>
                    {/* For You */}
                    <button
                      onClick={() => {
                        setFilterMode('museum');
                        setActiveFilter('for-you');
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setSelectedPlaceType(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] border border-[#9B2335]/20"
                      data-testid="drawer-museum-for-you"
                    >
                      <Heart className="h-5 w-5 icon-burgundy-gradient" />
                      <span className="text-sm font-semibold">For You</span>
                      <span className="text-xs text-[#9B2335]/60">({savedMuseumCount} saved)</span>
                    </button>
                  </div>
                )}

                {/* Gallery Type Selector */}
                {selectedSubcategory === 'galleries' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(galleryTypeConfig)
                        .filter(([key]) => key !== 'for-you')
                        .map(([key, config]) => {
                          const Icon = config.icon;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setFilterMode('gallery');
                                setActiveGalleryFilter(key);
                                setActiveFilter(null);
                                setActiveJazzFilter(null);
                                setActiveCinemaFilter(null);
                                setSelectedPlaceType(null);
                                setShowCategoryDrawer(false);
                                setSelectedCategory(null);
                                setSelectedSubcategory(null);
                              }}
                              className="p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md border border-gray-100"
                              data-testid={`drawer-gallery-type-${key}`}
                            >
                              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center bg-gray-50">
                                <Icon className="h-5 w-5 icon-burgundy-bold" />
                              </div>
                              <span className="text-xs font-medium text-gray-700 leading-tight">{config.label}</span>
                            </button>
                          );
                        })}
                    </div>
                    {/* For You */}
                    <button
                      onClick={() => {
                        setFilterMode('gallery');
                        setActiveGalleryFilter('for-you');
                        setActiveFilter(null);
                        setActiveJazzFilter(null);
                        setActiveCinemaFilter(null);
                        setSelectedPlaceType(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] border border-[#9B2335]/20"
                      data-testid="drawer-gallery-for-you"
                    >
                      <Heart className="h-5 w-5 icon-burgundy-gradient" />
                      <span className="text-sm font-semibold">For You</span>
                      <span className="text-xs text-[#9B2335]/60">({savedGalleryCount} saved)</span>
                    </button>
                  </div>
                )}

                {/* Jazz Type Selector */}
                {selectedSubcategory === 'jazz' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(jazzTypeConfig)
                        .filter(([key]) => key !== 'for-you')
                        .map(([key, config]) => {
                          const Icon = config.icon;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setFilterMode('jazz');
                                setActiveJazzFilter(key);
                                setActiveFilter(null);
                                setActiveGalleryFilter(null);
                                setActiveCinemaFilter(null);
                                setSelectedPlaceType(null);
                                setShowCategoryDrawer(false);
                                setSelectedCategory(null);
                                setSelectedSubcategory(null);
                              }}
                              className="p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md border border-gray-100"
                              data-testid={`drawer-jazz-type-${key}`}
                            >
                              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center bg-gray-50">
                                <Icon className="h-5 w-5 icon-burgundy-bold" />
                              </div>
                              <span className="text-xs font-medium text-gray-700 leading-tight">{config.label}</span>
                            </button>
                          );
                        })}
                    </div>
                    {/* For You */}
                    <button
                      onClick={() => {
                        setFilterMode('jazz');
                        setActiveJazzFilter('for-you');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveCinemaFilter(null);
                        setSelectedPlaceType(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] border border-[#9B2335]/20"
                      data-testid="drawer-jazz-for-you"
                    >
                      <Heart className="h-5 w-5 icon-burgundy-gradient" />
                      <span className="text-sm font-semibold">For You</span>
                      <span className="text-xs text-[#9B2335]/60">({savedJazzCount} saved)</span>
                    </button>
                  </div>
                )}

                {/* Cinema Type Selector */}
                {selectedSubcategory === 'cinema' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(cinemaTypeConfig)
                        .filter(([key]) => key !== 'for-you')
                        .map(([key, config]) => {
                          const Icon = config.icon;
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setFilterMode('cinema');
                                setActiveCinemaFilter(key);
                                setActiveFilter(null);
                                setActiveGalleryFilter(null);
                                setActiveJazzFilter(null);
                                setSelectedPlaceType(null);
                                setShowCategoryDrawer(false);
                                setSelectedCategory(null);
                                setSelectedSubcategory(null);
                              }}
                              className="p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md border border-gray-100"
                              data-testid={`drawer-cinema-type-${key}`}
                            >
                              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center bg-gray-50">
                                <Icon className="h-5 w-5 icon-burgundy-bold" />
                              </div>
                              <span className="text-xs font-medium text-gray-700 leading-tight">{config.label}</span>
                            </button>
                          );
                        })}
                    </div>
                    {/* For You */}
                    <button
                      onClick={() => {
                        setFilterMode('cinema');
                        setActiveCinemaFilter('for-you');
                        setActiveFilter(null);
                        setActiveGalleryFilter(null);
                        setActiveJazzFilter(null);
                        setSelectedPlaceType(null);
                        setShowCategoryDrawer(false);
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                      }}
                      className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 text-[#9B2335] border border-[#9B2335]/20"
                      data-testid="drawer-cinema-for-you"
                    >
                      <Heart className="h-5 w-5 icon-burgundy-gradient" />
                      <span className="text-sm font-semibold">For You</span>
                      <span className="text-xs text-[#9B2335]/60">({savedCinemaCount} saved)</span>
                    </button>
                  </div>
                )}
                
                {/* Navigation Footer - Onboarding Style */}
                <div className="mt-8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {(selectedCategory || selectedSubcategory) && (
                      <button 
                        onClick={() => {
                          if (selectedSubcategory) {
                            setSelectedSubcategory(null);
                          } else if (selectedCategory) {
                            setSelectedCategory(null);
                          }
                        }}
                        className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                        data-testid="drawer-back"
                      >
                        <ChevronLeft className="h-5 w-5 text-gray-600" />
                      </button>
                    )}
                    {/* Progress dots */}
                    <div className="flex gap-1.5">
                      <div className={`h-1.5 rounded-full transition-all duration-300 ${
                        !selectedCategory ? 'w-6 bg-[#9B2335]' : 'w-1.5 bg-[#9B2335]/50'
                      }`} />
                      <div className={`h-1.5 rounded-full transition-all duration-300 ${
                        selectedCategory && !selectedSubcategory ? 'w-6 bg-[#9B2335]' : selectedCategory ? 'w-1.5 bg-[#9B2335]/50' : 'w-1.5 bg-black/20'
                      }`} />
                      <div className={`h-1.5 rounded-full transition-all duration-300 ${
                        selectedSubcategory ? 'w-6 bg-[#9B2335]' : 'w-1.5 bg-black/20'
                      }`} />
                    </div>
                  </div>
                  
                  {/* Show All / Close Button */}
                  <button
                    onClick={() => {
                      setActiveFilter(null);
                      setActiveGalleryFilter(null);
                      setActiveJazzFilter(null);
                      setActiveCinemaFilter(null);
                      setFilterMode(null);
                      setSelectedPlaceType(null);
                      setShowCategoryDrawer(false);
                      setSelectedCategory(null);
                      setSelectedSubcategory(null);
                    }}
                    className="rounded-full h-12 px-5 flex items-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
                    data-testid="drawer-show-all"
                  >
                    <span className="text-sm font-medium">Show All</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Profile Drawer */}
      <AnimatePresence>
        {showProfileDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProfileDrawer(false)}
              className="fixed inset-0 bg-black/40 z-[100]"
            />
            
            {/* Slide-out Drawer from Left */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-sm bg-[#fdfbf7] z-[100] flex flex-col shadow-2xl"
            >
              {/* Profile Header */}
              <div className="p-6 pb-4 bg-white border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-display font-bold text-gray-800">Profile</h2>
                  <button
                    onClick={() => setShowProfileDrawer(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
                  >
                    <X className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                
                {/* User Info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                    {currentUser?.profileImageUrl ? (
                      <img src={getAvatarUrl(currentUser)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-lg text-gray-800 truncate">
                      {getDisplayName(currentUser)}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">@{currentUser?.username || 'user'}</p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-1">
                  {/* View Profile */}
                  <button
                    onClick={() => {
                      setShowProfileDrawer(false);
                      navigate('/profile');
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white transition-colors"
                    data-testid="drawer-view-profile"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    <span className="font-medium text-gray-700">View Profile</span>
                  </button>

                  {/* Notifications */}
                  <button
                    onClick={() => {
                      setShowProfileDrawer(false);
                      navigate('/notifications');
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white transition-colors"
                    data-testid="drawer-notifications"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center relative">
                      <Bell className="h-5 w-5 text-gray-600" />
                      {(unreadData?.count || 0) > 0 && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#9B2335] rounded-full flex items-center justify-center">
                          <span className="text-[10px] text-white font-bold">{unreadData?.count}</span>
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-gray-700">Notifications</span>
                    {(unreadData?.count || 0) > 0 && (
                      <span className="ml-auto text-sm text-[#9B2335] font-medium">{unreadData?.count} new</span>
                    )}
                  </button>

                  {/* Saved Lists */}
                  <button
                    onClick={() => {
                      setShowProfileDrawer(false);
                      navigate('/lists');
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white transition-colors"
                    data-testid="drawer-saved-lists"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Bookmark className="h-5 w-5 text-gray-600" />
                    </div>
                    <span className="font-medium text-gray-700">Saved Lists</span>
                  </button>

                  {/* Divider */}
                  <div className="h-px bg-gray-200 my-3" />

                  {/* Settings */}
                  <button
                    onClick={() => {
                      setShowProfileDrawer(false);
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white transition-colors"
                    data-testid="drawer-settings"
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Settings className="h-5 w-5 text-gray-600" />
                    </div>
                    <span className="font-medium text-gray-700">Settings</span>
                  </button>

                  {/* Divider */}
                  <div className="h-px bg-gray-200 my-3" />

                  {/* Logout */}
                  <button
                    onClick={async () => {
                      setShowProfileDrawer(false);
                      try {
                        await fetch('/api/auth/logout', {
                          method: 'POST',
                          credentials: 'include'
                        });
                        localStorage.removeItem('tailr_user');
                        window.location.href = '/';
                      } catch (error) {
                        console.error('Logout failed:', error);
                      }
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-red-50 transition-colors"
                    data-testid="drawer-logout"
                  >
                    <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                      <LogOut className="h-5 w-5 text-[#9B2335]" />
                    </div>
                    <span className="font-medium text-[#9B2335]">Log Out</span>
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-100 bg-white">
                <p className="text-xs text-gray-400 text-center">Tailr v1.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function StarRating({ value, onChange, readonly = false }: { value: number; onChange?: (v: number) => void; readonly?: boolean }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5" data-testid="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={`transition-colors ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
          data-testid={`star-${star}`}
        >
          <Star
            className={`h-5 w-5 ${(hovered || value) >= star ? 'text-[#9B2335] fill-[#9B2335]' : 'text-gray-300'}`}
          />
        </button>
      ))}
    </div>
  );
}

const EAT_DRINK_TYPES = new Set([
  'restaurant','bar','cafe','fine_dining','italian','japanese','american','mexican',
  'mediterranean','specialty_coffee','bakery_cafe','study_cafe','brunch_cafe','matcha_tea',
  'rooftop_cafe','wine_bar','cocktail_bar','rooftop_bar','speakeasy','brewery','sports_bar',
  'classic_deli','bodega','sandwich_shop','bagel_shop','bakery','deli','pizza_restaurant',
  'dessert','ice_cream','street_food','fast_casual','late_night',
]);

const NO_SECOND_BUTTON_TYPES = new Set([
  // Arts (no interaction beyond directions)
  'gallery','museum',
  // Shops & Boutiques
  'boutique','vintage_shop','streetwear_shop','concept_store','bookstore','record_store',
  'home_design','design_object_store','food_hall','market','farmers_market','popup_shop',
  'specialty_grocery','wine_spirits_shop','florist','antique_shop','gift_shop',
  // Experiences & Events
  'concert_venue','party','class_workshop','tasting_event','festival','popup_event',
  'seasonal_event','sports_event','tour','activity_bar','outdoor_activity','pocket_park',
  'scenic_view','waterfront_spot','hidden_spot','local_gem',
]);

function PlaceDetailSheet({ place, onClose, onDirections, onCheckin, savedPlaceIds }: { 
  place: Place; 
  onClose: () => void;
  onDirections: () => void;
  onCheckin: () => void;
  savedPlaceIds: Set<string>;
}) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const { data: photosData, isLoading: loadingPhotos } = usePlacePhotos(place.id);
  const { data: reviewsData } = usePlaceReviews(place.id);
  const { mutate: submitReview, isPending: submittingReview, error: reviewError, isSuccess: reviewSuccess } = useSubmitReview(place.id);
  const { mutate: updateReview, isPending: updatingReview, error: updateReviewError } = useUpdateReview(place.id);
  const { mutate: deleteReview, isPending: deletingReview } = useDeleteReview(place.id);
  const { currentUser } = useCurrentUser();
  const { mutate: saveIt, isPending: saving } = useSavePlace();
  const { mutate: unsaveIt, isPending: unsaving } = useUnsavePlace();
  const isSaved = savedPlaceIds.has(place.id);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(0);
  const [editText, setEditText] = useState('');
  const [showAddPhotoModal, setShowAddPhotoModal] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: submitPhoto, isPending: submittingPhoto } = useAddPlacePhoto(place.id);
  const { mutate: deletePhoto, isPending: deletingPhoto } = useDeletePlacePhoto(place.id);
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState<string | null>(null);
  const { uploadFile, isUploading: isUploadingPhoto } = useUpload();

  const resetPhotoModal = useCallback(() => {
    setShowAddPhotoModal(false);
    setPhotoCaption('');
    setPhotoError('');
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  }, [previewUrl]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select an image file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Image must be smaller than 10MB');
      return;
    }
    setPhotoError('');
    setSelectedFile(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  }, [previewUrl]);

  const handleSubmitPhoto = useCallback(async () => {
    if (!selectedFile) {
      setPhotoError('Please choose a photo');
      return;
    }
    setPhotoError('');
    const result = await uploadFile(selectedFile);
    if (!result) {
      setPhotoError('Upload failed. Please try again.');
      return;
    }
    submitPhoto(
      { url: result.objectPath, caption: photoCaption.trim() || undefined },
      {
        onSuccess: () => resetPhotoModal(),
        onError: (err: Error) => setPhotoError(err.message),
      }
    );
  }, [selectedFile, uploadFile, photoCaption, submitPhoto, resetPhotoModal]);

  const handleToggleSave = () => {
    if (!currentUser) return;
    if (isSaved) {
      unsaveIt({ userId: currentUser.id, placeId: place.id });
    } else {
      saveIt({ userId: currentUser.id, placeId: place.id, place });
    }
  };

  const reviews = reviewsData?.reviews ?? [];
  const avgRating = reviewsData?.avgRating ?? null;
  const userReview = reviews.find(r => r.userId === currentUser?.id);
  const userAlreadyReviewed = !!userReview;

  const handleStartEdit = (review: { id: string; rating: number; text: string | null }) => {
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditText(review.text ?? '');
  };

  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditRating(0);
    setEditText('');
  };

  const handleSubmitEdit = () => {
    if (editRating === 0 || !editingReviewId) return;
    updateReview(
      { reviewId: editingReviewId, data: { rating: editRating, text: editText.trim() || undefined } },
      { onSuccess: handleCancelEdit }
    );
  };

  const handleDeleteReview = (reviewId: string) => {
    deleteReview(reviewId);
  };

  const googlePhotos = photosData?.photos ?? [];
  const allPhotos = googlePhotos.length > 0
    ? googlePhotos
    : [{ url: place.image, attribution: '' }];
  
  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % allPhotos.length);
  };
  
  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
  };

  const handleSubmitReview = () => {
    if (reviewRating === 0) return;
    submitReview(
      { rating: reviewRating, text: reviewText.trim() || undefined },
      {
        onSuccess: () => {
          setReviewRating(0);
          setReviewText('');
          setShowReviewForm(false);
        },
      }
    );
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
      className="absolute bottom-0 left-0 right-0 z-[600] bg-white rounded-t-[28px] shadow-[0_-4px_24px_rgba(0,0,0,0.08)] p-0 overflow-hidden max-h-[80vh] md:max-w-md md:left-1/2 md:-translate-x-1/2 md:bottom-4 md:rounded-[28px] mb-[72px] md:mb-4 flex flex-col"
    >
      {/* Minimal drag indicator */}
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-1 bg-gray-200 rounded-full z-10" />
      
      {/* Photo Gallery */}
      <div className="relative h-48 flex-shrink-0 bg-gray-100">
        {loadingPhotos ? (
          <div className="w-full h-full animate-pulse bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200" />
        ) : (
          <img 
            src={allPhotos[currentPhotoIndex]?.url || place.image} 
            alt={place.name} 
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />
        
        {/* Photo Navigation */}
        {allPhotos.length > 1 && (
          <>
            <button
              onClick={prevPhoto}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              data-testid="button-prev-photo"
            >
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            </button>
            <button
              onClick={nextPhoto}
              className="absolute right-12 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              data-testid="button-next-photo"
            >
              <ChevronRight className="h-4 w-4 text-gray-600" />
            </button>
          </>
        )}

        {/* Photo Counter - Minimal */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          {loadingPhotos ? (
            <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg">
              <span className="text-white text-[10px]">Loading...</span>
            </div>
          ) : allPhotos.length > 1 && (
            <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg">
              <span className="text-white text-[10px] font-medium">{currentPhotoIndex + 1} / {allPhotos.length}</span>
            </div>
          )}
          {!loadingPhotos && allPhotos[currentPhotoIndex]?.isCommunity && allPhotos[currentPhotoIndex]?.addedBy && (
            <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg flex items-center gap-1" data-testid="badge-photo-credit">
              <span className="text-white/70 text-[10px]">Added by</span>
              <span className="text-white text-[10px] font-medium">{allPhotos[currentPhotoIndex].addedBy}</span>
            </div>
          )}
        </div>
        
        <button 
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          onClick={onClose}
          data-testid="button-close-place"
        >
          <X className="h-4 w-4 text-gray-600" />
        </button>

        {currentUser && (
          <button
            className="absolute top-12 right-3 z-20 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            onClick={handleToggleSave}
            disabled={saving || unsaving}
            data-testid="button-save-place"
          >
            <Heart className={`h-4 w-4 transition-colors ${isSaved ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-500'}`} />
          </button>
        )}

        {currentUser && allPhotos[currentPhotoIndex]?.isCommunity && allPhotos[currentPhotoIndex]?.userId === currentUser.id && allPhotos[currentPhotoIndex]?.id && (
          <button
            className="absolute top-[5.25rem] right-3 z-20 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            onClick={() => setConfirmDeletePhotoId(allPhotos[currentPhotoIndex].id!)}
            disabled={deletingPhoto}
            data-testid="button-delete-photo"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </button>
        )}

        {currentUser && (
          <button
            className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1.5 shadow-sm hover:bg-white transition-colors"
            onClick={() => setShowAddPhotoModal(true)}
            data-testid="button-add-photo"
          >
            <Image className="h-3.5 w-3.5 text-gray-600" />
            <span className="text-[11px] font-medium text-gray-600">Add Photo</span>
          </button>
        )}
      </div>

      {/* Scrollable content */}
      <div className="overflow-y-auto flex-1">
        {/* Photo Thumbnails - Minimal */}
        {allPhotos.length > 1 && (
          <div className="flex gap-1 px-4 py-2 overflow-x-auto hide-scrollbar">
            {allPhotos.slice(0, 6).map((photo, index) => (
              <button
                key={index}
                onClick={() => setCurrentPhotoIndex(index)}
                className={`flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden transition-all ${
                  currentPhotoIndex === index ? 'ring-2 ring-[#9B2335] ring-offset-1' : 'opacity-50 hover:opacity-80'
                }`}
              >
                <img src={photo.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {allPhotos.length > 6 && (
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                <span className="text-[10px] text-gray-400 font-medium">+{allPhotos.length - 6}</span>
              </div>
            )}
          </div>
        )}

        <div className="p-4 bg-white">
          <div className="flex justify-between items-start mb-1.5">
            <div>
              <h2 className="text-xl font-display font-semibold text-gray-900" data-testid="text-place-name">
                {place.name}
              </h2>
              <p className="text-gray-400 text-xs uppercase tracking-wider mt-0.5">{place.type}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1" title="Curated rating">
                  <Star className="h-3.5 w-3.5 text-[#9B2335] fill-[#9B2335]" />
                  <span className="text-gray-700 font-medium text-sm" data-testid="text-curated-rating">{place.rating}</span>
                </div>
                <span className="text-gray-300">·</span>
                <span className="text-gray-400 text-sm">{place.price}</span>
              </div>
              {avgRating !== null && (
                <div className="flex items-center gap-1" title="Community rating">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  <span className="text-xs text-gray-500" data-testid="text-community-rating">
                    {avgRating} community
                  </span>
                  <span className="text-xs text-gray-400">({reviews.length})</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 my-2.5">
            {place.tags.map(tag => (
              <span key={tag} className="px-2 py-0.5 rounded-md bg-gray-50 text-[11px] text-gray-500">
                {tag}
              </span>
            ))}
          </div>

          <p className="text-gray-500 leading-relaxed text-sm mb-3 line-clamp-2">
            {place.description}
          </p>

          {/* Opening Hours - Minimalist */}
          {place.hours && (
            <div className="flex items-center gap-1.5 mb-4">
              <Clock className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs font-medium text-gray-500">{place.hours}</span>
            </div>
          )}

          <div className="flex gap-2">
            <button 
              onClick={onDirections}
              className="flex-1 flex items-center justify-center gap-2 bg-[#9B2335] text-white py-2.5 rounded-xl font-medium text-sm hover:bg-[#9B2335]/90 transition-colors"
              data-testid="button-directions"
            >
              <Navigation className="h-4 w-4" />
              Directions
            </button>
            {EAT_DRINK_TYPES.has(place.type) ? (
              <a
                href={`https://www.opentable.com/s?query=${encodeURIComponent(place.name + ' New York')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-200 transition-colors"
                data-testid="button-reservations"
              >
                <Calendar className="h-4 w-4" />
                Reservations
              </a>
            ) : !NO_SECOND_BUTTON_TYPES.has(place.type) && (
              <button 
                onClick={onCheckin}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-200 transition-colors"
                data-testid="button-checkin"
              >
                Check In
              </button>
            )}
          </div>

          {/* Reviews Section */}
          <div className="mt-5" data-testid="section-reviews">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">
                Community Reviews {reviews.length > 0 && <span className="text-gray-400 font-normal">({reviews.length})</span>}
              </h3>
              {currentUser && !userAlreadyReviewed && !showReviewForm && (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="text-xs text-[#9B2335] font-medium hover:underline"
                  data-testid="button-write-review"
                >
                  Write a review
                </button>
              )}
            </div>

            {/* Review form */}
            {showReviewForm && currentUser && !userAlreadyReviewed && (
              <div className="mb-4 p-3 bg-gray-50 rounded-xl" data-testid="form-review">
                <p className="text-xs text-gray-500 mb-2">Your rating</p>
                <StarRating value={reviewRating} onChange={setReviewRating} />
                <textarea
                  className="w-full mt-2.5 text-sm border border-gray-200 rounded-lg p-2.5 resize-none focus:outline-none focus:ring-1 focus:ring-[#9B2335] bg-white"
                  placeholder="Share your experience (optional)"
                  rows={3}
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  data-testid="input-review-text"
                />
                {reviewError && (
                  <p className="text-xs text-red-500 mt-1" data-testid="text-review-error">{(reviewError as Error).message}</p>
                )}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleSubmitReview}
                    disabled={reviewRating === 0 || submittingReview}
                    className="flex-1 bg-[#9B2335] text-white py-2 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#9B2335]/90 transition-colors"
                    data-testid="button-submit-review"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button
                    onClick={() => { setShowReviewForm(false); setReviewRating(0); setReviewText(''); }}
                    className="px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                    data-testid="button-cancel-review"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {reviewSuccess && (
              <p className="text-xs text-green-600 mb-3 font-medium" data-testid="text-review-success">Review submitted!</p>
            )}

            {!currentUser && (
              <p className="text-xs text-gray-400 mb-3" data-testid="text-login-to-review">Log in to leave a review.</p>
            )}

            {/* Always show the user's own review with edit/delete controls */}
            {userReview && (
              <div className="mb-3" data-testid="section-your-review">
                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-1.5">Your Review</p>
                <div className="border border-[#9B2335]/20 rounded-xl p-3 bg-rose-50/30" data-testid={`review-${userReview.id}`}>
                  {editingReviewId === userReview.id ? (
                    <div data-testid="form-edit-review">
                      <p className="text-xs text-gray-500 mb-2">Edit your rating</p>
                      <StarRating value={editRating} onChange={setEditRating} />
                      <textarea
                        className="w-full mt-2.5 text-sm border border-gray-200 rounded-lg p-2.5 resize-none focus:outline-none focus:ring-1 focus:ring-[#9B2335] bg-white"
                        placeholder="Share your experience (optional)"
                        rows={3}
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        data-testid="input-edit-review-text"
                      />
                      {updateReviewError && (
                        <p className="text-xs text-red-500 mt-1" data-testid="text-edit-review-error">{(updateReviewError as Error).message}</p>
                      )}
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={handleSubmitEdit}
                          disabled={editRating === 0 || updatingReview}
                          className="flex-1 bg-[#9B2335] text-white py-2 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#9B2335]/90 transition-colors"
                          data-testid="button-save-edit-review"
                        >
                          {updatingReview ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                          data-testid="button-cancel-edit-review"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <StarRating value={userReview.rating} readonly />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleStartEdit(userReview)}
                            className="text-[10px] text-[#9B2335] font-medium hover:underline"
                            data-testid={`button-edit-review-${userReview.id}`}
                          >
                            Edit
                          </button>
                          <span className="text-gray-300 text-[10px]">|</span>
                          <button
                            onClick={() => handleDeleteReview(userReview.id)}
                            disabled={deletingReview}
                            className="text-[10px] text-gray-400 font-medium hover:text-red-500 hover:underline disabled:opacity-50"
                            data-testid={`button-delete-review-${userReview.id}`}
                          >
                            {deletingReview ? '...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                      {userReview.text && (
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed" data-testid={`review-text-${userReview.id}`}>
                          {userReview.text}
                        </p>
                      )}
                      <p className="text-[10px] text-gray-300 mt-1">
                        {new Date(userReview.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Community reviews (other users, up to 5) */}
            {reviews.filter(r => r.userId !== currentUser?.id).length === 0 && !userReview ? (
              <p className="text-xs text-gray-400 text-center py-4" data-testid="text-no-reviews">No reviews yet. Be the first!</p>
            ) : reviews.filter(r => r.userId !== currentUser?.id).length > 0 ? (
              <div className="space-y-3" data-testid="list-reviews">
                {reviews.filter(r => r.userId !== currentUser?.id).slice(0, 5).map(review => (
                  <div key={review.id} className="border-b border-gray-50 pb-3 last:border-0" data-testid={`review-${review.id}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={review.user?.profileImageUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40`}
                          alt={getDisplayName(review.user)}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="text-xs font-medium text-gray-700" data-testid={`reviewer-name-${review.id}`}>
                          {getDisplayName(review.user)}
                        </span>
                      </div>
                      <StarRating value={review.rating} readonly />
                    </div>
                    {review.text && (
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed" data-testid={`review-text-${review.id}`}>
                        {review.text}
                      </p>
                    )}
                    <p className="text-[10px] text-gray-300 mt-1">
                      {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Delete Photo Confirmation Dialog */}
      <AnimatePresence>
        {confirmDeletePhotoId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 z-[700] rounded-t-[28px]"
              onClick={() => setConfirmDeletePhotoId(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              className="absolute left-4 right-4 bottom-24 z-[710] bg-white rounded-2xl p-5 shadow-xl"
              data-testid="dialog-delete-photo"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <Trash2 className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Delete photo?</h3>
                  <p className="text-gray-500 text-xs mt-0.5">This will permanently remove your photo from this gallery.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                  onClick={() => setConfirmDeletePhotoId(null)}
                  data-testid="button-cancel-delete-photo"
                >
                  Cancel
                </button>
                <button
                  className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-60"
                  onClick={() => {
                    if (!confirmDeletePhotoId) return;
                    deletePhoto(confirmDeletePhotoId, {
                      onSuccess: () => {
                        setConfirmDeletePhotoId(null);
                        setCurrentPhotoIndex(0);
                      },
                      onError: () => setConfirmDeletePhotoId(null),
                    });
                  }}
                  disabled={deletingPhoto}
                  data-testid="button-confirm-delete-photo"
                >
                  {deletingPhoto ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Photo Modal */}
      <AnimatePresence>
        {showAddPhotoModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 z-[700] rounded-t-[28px]"
              onClick={resetPhotoModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 z-[800] bg-white rounded-t-[20px] p-5 shadow-xl"
              data-testid="add-photo-modal"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Add a Photo</h3>
                <button
                  onClick={resetPhotoModal}
                  className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center"
                  data-testid="button-close-add-photo"
                >
                  <X className="h-3.5 w-3.5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                  data-testid="input-photo-file"
                />

                {/* File picker area */}
                {!previewUrl ? (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-200 rounded-xl py-8 flex flex-col items-center gap-2 text-gray-400 hover:border-[#9B2335]/40 hover:text-[#9B2335] transition-colors"
                    data-testid="button-choose-photo"
                  >
                    <Upload className="h-6 w-6" />
                    <span className="text-sm font-medium">Choose a photo from your device</span>
                    <span className="text-xs">JPG, PNG, GIF up to 10MB</span>
                  </button>
                ) : (
                  <div className="relative rounded-xl overflow-hidden h-40 bg-gray-100">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      data-testid="img-photo-preview"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2.5 py-1 rounded-lg"
                      data-testid="button-change-photo"
                    >
                      Change
                    </button>
                  </div>
                )}

                {photoError && (
                  <p className="text-[11px] text-red-500" data-testid="text-photo-error">{photoError}</p>
                )}

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Caption <span className="text-gray-400">(optional)</span></label>
                  <input
                    type="text"
                    placeholder="Describe your photo..."
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9B2335]/20 focus:border-[#9B2335] transition-all"
                    data-testid="input-photo-caption"
                  />
                </div>

                <button
                  onClick={handleSubmitPhoto}
                  disabled={isUploadingPhoto || submittingPhoto || !selectedFile}
                  className="w-full bg-[#9B2335] text-white rounded-xl py-2.5 text-sm font-medium hover:bg-[#7a1c29] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="button-submit-photo"
                >
                  {isUploadingPhoto ? 'Uploading...' : submittingPhoto ? 'Adding...' : 'Add Photo'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
