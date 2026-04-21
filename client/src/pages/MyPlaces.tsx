import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import MapView from "@/components/Map/MapView";
import { useSavedPlaces, useSavePlace, useUnsavePlace, usePlacePhotos, usePlaceReviews, useSubmitReview, type Place } from "@/lib/api";
import { useCurrentUser } from "@/lib/userContext";
import { Heart, MapIcon, PlusCircle, Gamepad2, Bookmark, Star, ChevronLeft, ChevronRight, X, Navigation } from "lucide-react";
import { TailrLogo } from "@/components/ui/TailrLogo";

const NYC_CENTER: [number, number] = [40.7128, -74.0060];

const PLACE_TYPE_LABELS: Record<string, string> = {
  restaurant: "Restaurant", bar: "Bar", cafe: "Café", fine_dining: "Fine Dining",
  italian: "Italian", japanese: "Japanese", american: "American", mexican: "Mexican",
  mediterranean: "Mediterranean", specialty_coffee: "Specialty Coffee", bakery_cafe: "Bakery Café",
  study_cafe: "Study Café", brunch_cafe: "Brunch", matcha_tea: "Matcha & Tea",
  rooftop_cafe: "Rooftop Café", wine_bar: "Wine Bar", cocktail_bar: "Cocktail Bar",
  rooftop_bar: "Rooftop Bar", speakeasy: "Speakeasy", brewery: "Brewery",
  sports_bar: "Sports Bar", classic_deli: "Classic Deli", bodega: "Bodega",
  sandwich_shop: "Sandwich Shop", bagel_shop: "Bagel Shop",
  museum: "Museum", gallery: "Gallery", jazz_bar: "Jazz Bar", cinema: "Cinema",
  boutique: "Boutique", vintage_shop: "Vintage Shop", streetwear_shop: "Streetwear",
  concept_store: "Concept Store", bookstore: "Bookstore", record_store: "Record Store",
  home_design: "Home Design", design_object_store: "Design Objects", food_hall: "Food Hall",
  farmers_market: "Farmers Market", popup_shop: "Pop-up Shop", specialty_grocery: "Specialty Grocery",
  wine_spirits_shop: "Wine & Spirits", florist: "Florist", antique_shop: "Antiques",
  gift_shop: "Gift Shop",
  concert_venue: "Concert Venue", comedy_club: "Comedy Club", theatre: "Theatre",
  party: "Nightlife", class_workshop: "Workshop", tasting_event: "Food & Drink Event",
};

function StarRating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`h-3 w-3 ${s <= Math.round(value) ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-300'}`} />
      ))}
    </div>
  );
}

function SavedPlaceCard({ place, onTap, isSaved, onToggleSave }: {
  place: Place;
  onTap: () => void;
  isSaved: boolean;
  onToggleSave: (e: React.MouseEvent) => void;
}) {
  const { data: photosData } = usePlacePhotos(place.id);
  const googlePhotos = photosData?.photos ?? [];
  const photo = googlePhotos.length > 0 ? googlePhotos[0].url : place.image;
  const rating = place.communityRating ?? place.rating;

  return (
    <div
      className="flex items-center gap-3 p-3 bg-white rounded-2xl shadow-sm border border-gray-100 cursor-pointer active:scale-[0.98] transition-transform"
      onClick={onTap}
      data-testid={`card-saved-place-${place.id}`}
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
        <img src={photo} alt={place.name} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm truncate" data-testid={`text-place-name-${place.id}`}>{place.name}</p>
        <p className="text-xs text-[#9B2335]/70 font-medium mt-0.5">{PLACE_TYPE_LABELS[place.type] ?? place.type}</p>
        <div className="flex items-center gap-2 mt-1">
          <StarRating value={rating} />
          <span className="text-xs text-gray-500">{rating.toFixed(1)}</span>
          {place.price && <span className="text-xs text-gray-400">{place.price}</span>}
        </div>
        {place.tags && place.tags.length > 0 && (
          <div className="flex gap-1 mt-1 overflow-hidden">
            {place.tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                {tag.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={onToggleSave}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 flex-shrink-0"
        data-testid={`button-unsave-${place.id}`}
      >
        <Heart className={`h-4 w-4 ${isSaved ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-400'}`} />
      </button>
    </div>
  );
}

function PlaceDetailSheet({ place, onClose, savedPlaceIds }: {
  place: Place;
  onClose: () => void;
  savedPlaceIds: Set<string>;
}) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const { data: photosData, isLoading: loadingPhotos } = usePlacePhotos(place.id);
  const { data: reviewsData } = usePlaceReviews(place.id);
  const { currentUser } = useCurrentUser();
  const { mutate: saveIt, isPending: saving } = useSavePlace();
  const { mutate: unsaveIt, isPending: unsaving } = useUnsavePlace();
  const isSaved = savedPlaceIds.has(place.id);

  const googlePhotos = photosData?.photos ?? [];
  const allPhotos = googlePhotos.length > 0 ? googlePhotos : [{ url: place.image, attribution: '' }];
  const reviews = reviewsData?.reviews ?? [];
  const avgRating = reviewsData?.avgRating ?? null;

  const nextPhoto = () => setCurrentPhotoIndex(p => (p + 1) % allPhotos.length);
  const prevPhoto = () => setCurrentPhotoIndex(p => (p - 1 + allPhotos.length) % allPhotos.length);

  const handleToggleSave = () => {
    if (!currentUser) return;
    if (isSaved) {
      unsaveIt({ userId: currentUser.id, placeId: place.id });
    } else {
      saveIt({ userId: currentUser.id, placeId: place.id, place });
    }
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
      className="absolute bottom-0 left-0 right-0 z-[600] bg-white rounded-t-[28px] shadow-[0_-4px_24px_rgba(0,0,0,0.08)] overflow-hidden max-h-[80vh] mb-[72px] flex flex-col"
    >
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-1 bg-gray-200 rounded-full z-10" />

      <div className="relative h-48 flex-shrink-0 bg-gray-100">
        {loadingPhotos ? (
          <div className="w-full h-full animate-pulse bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200" />
        ) : (
          <img src={allPhotos[currentPhotoIndex]?.url || place.image} alt={place.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

        {allPhotos.length > 1 && (
          <>
            <button onClick={prevPhoto} className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            </button>
            <button onClick={nextPhoto} className="absolute right-12 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center shadow-sm">
              <ChevronRight className="h-4 w-4 text-gray-600" />
            </button>
          </>
        )}

        {allPhotos.length > 1 && (
          <div className="absolute bottom-3 left-3">
            <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg">
              <span className="text-white text-[10px] font-medium">{currentPhotoIndex + 1} / {allPhotos.length}</span>
            </div>
          </div>
        )}

        <button
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
          onClick={onClose}
          data-testid="button-close-place-myplaces"
        >
          <X className="h-4 w-4 text-gray-600" />
        </button>

        <button
          className="absolute top-12 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
          onClick={handleToggleSave}
          disabled={saving || unsaving}
          data-testid="button-save-place-myplaces"
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-500'}`} />
        </button>
      </div>

      <div className="overflow-y-auto flex-1 p-4 pb-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="font-display text-xl font-bold text-gray-900 flex-1 pr-2">{place.name}</h2>
          {place.price && <span className="text-sm text-gray-500 font-medium">{place.price}</span>}
        </div>
        <p className="text-xs text-[#9B2335] font-medium mb-2">{PLACE_TYPE_LABELS[place.type] ?? place.type}</p>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} className={`h-3.5 w-3.5 ${s <= Math.round(avgRating ?? place.rating) ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-300'}`} />
            ))}
          </div>
          <span className="text-sm font-medium text-gray-700">{(avgRating ?? place.rating).toFixed(1)}</span>
          {reviews.length > 0 && <span className="text-xs text-gray-400">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>}
        </div>

        {place.tags && place.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {place.tags.slice(0, 5).map(tag => (
              <span key={tag} className="text-xs bg-[#9B2335]/8 text-[#9B2335]/80 px-2.5 py-1 rounded-full border border-[#9B2335]/10">
                {tag.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}

        {place.description && (
          <p className="text-sm text-gray-600 leading-relaxed mb-3">{place.description}</p>
        )}

        {place.hours && (
          <p className="text-xs text-gray-400 mb-3">Hours: {place.hours}</p>
        )}

        {reviews.length > 0 && (
          <div className="mt-3">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Community Reviews</h3>
            <div className="space-y-2">
              {reviews.slice(0, 3).map(r => (
                <div key={r.id} className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1 mb-1">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`h-3 w-3 ${s <= r.rating ? 'fill-[#9B2335] text-[#9B2335]' : 'text-gray-300'}`} />
                    ))}
                    <span className="text-xs text-gray-400 ml-1">{r.rating}/5</span>
                  </div>
                  {r.text && <p className="text-xs text-gray-600">{r.text}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function MyPlaces() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const { data: savedPlaces = [], isLoading } = useSavedPlaces(currentUser?.id || '');
  const { mutate: saveIt } = useSavePlace();
  const { mutate: unsaveIt } = useUnsavePlace();
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const savedPlaceIds = useMemo(() => new Set(savedPlaces.map((p: Place) => p.id)), [savedPlaces]);

  const mapCenter: [number, number] = useMemo(() => {
    if (savedPlaces.length === 0) return NYC_CENTER;
    const avgLat = savedPlaces.reduce((s: number, p: Place) => s + p.latitude, 0) / savedPlaces.length;
    const avgLon = savedPlaces.reduce((s: number, p: Place) => s + p.longitude, 0) / savedPlaces.length;
    return [avgLat, avgLon];
  }, [savedPlaces]);

  const handleToggleSave = (e: React.MouseEvent, place: Place) => {
    e.stopPropagation();
    if (!currentUser) return;
    if (savedPlaceIds.has(place.id)) {
      unsaveIt({ userId: currentUser.id, placeId: place.id });
    } else {
      saveIt({ userId: currentUser.id, placeId: place.id, place });
    }
  };

  return (
    <div className="relative h-[100dvh] w-full bg-[#FDFBF7] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-40 pt-safe">
        <div className="flex items-center justify-between px-4 pt-12 pb-3">
          <TailrLogo className="h-7" />
          <h1 className="font-display text-xl font-bold text-gray-900">My Places</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Map — takes upper portion */}
      <div className="flex-1 min-h-0">
        <MapView
          places={savedPlaces as Place[]}
          selectedPlaceId={selectedPlace?.id}
          onSelectPlace={(place) => setSelectedPlace(place)}
          center={mapCenter}
        />
      </div>

      {/* Saved places list — slides up from bottom */}
      <div className="absolute bottom-[84px] left-0 right-0 z-30 max-h-[50vh] flex flex-col">
        <div className="mx-4 mb-2">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/60 overflow-hidden">
            {/* Handle */}
            <div className="flex justify-center pt-2 pb-1">
              <div className="w-8 h-1 bg-gray-300 rounded-full" />
            </div>

            {/* Count label */}
            <div className="px-4 pb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-800">
                {isLoading ? 'Loading...' : `${savedPlaces.length} saved place${savedPlaces.length !== 1 ? 's' : ''}`}
              </span>
              <Bookmark className="h-4 w-4 text-[#9B2335]" />
            </div>

            {/* List */}
            <div className="overflow-y-auto max-h-[184px] px-3 pb-3 space-y-2">
              {isLoading ? (
                <div className="py-8 text-center">
                  <div className="animate-pulse text-gray-400 text-sm">Loading saved places...</div>
                </div>
              ) : savedPlaces.length === 0 ? (
                <div className="py-8 text-center">
                  <Heart className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-500">No saved places yet</p>
                  <p className="text-xs text-gray-400 mt-1">Tap the heart on any place to save it here</p>
                </div>
              ) : (
                savedPlaces.map((place: Place) => (
                  <SavedPlaceCard
                    key={place.id}
                    place={place}
                    isSaved={savedPlaceIds.has(place.id)}
                    onTap={() => setSelectedPlace(place)}
                    onToggleSave={(e) => handleToggleSave(e, place)}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Place detail sheet */}
      <AnimatePresence>
        {selectedPlace && (
          <PlaceDetailSheet
            place={selectedPlace}
            onClose={() => setSelectedPlace(null)}
            savedPlaceIds={savedPlaceIds}
          />
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      <div className="absolute bottom-4 left-4 right-4 h-[72px] bg-white/70 backdrop-blur-xl z-50 shadow-[0_4px_20px_rgba(0,0,0,0.1)] rounded-[28px] border border-white/50">
        <div className="absolute inset-0 flex items-center justify-around px-4">
          <button
            onClick={() => navigate('/home')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-explore"
          >
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <MapIcon className="h-5 w-5 text-gray-600 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-600">Explore</span>
          </button>

          <button
            onClick={() => {}}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-my-places"
          >
            <div className="w-10 h-10 rounded-full bg-[#9B2335]/10 flex items-center justify-center">
              <Bookmark className="h-5 w-5 text-[#9B2335]" fill="currentColor" />
            </div>
            <span className="text-[11px] font-semibold text-[#9B2335]">My Places</span>
          </button>

          <button
            onClick={() => navigate('/checkin')}
            className="flex flex-col items-center justify-center -mt-8"
            data-testid="nav-checkin"
          >
            <div className="w-14 h-14 bg-[#9B2335] rounded-full flex items-center justify-center shadow-lg shadow-[#9B2335]/30">
              <PlusCircle className="h-7 w-7 text-white stroke-[1.5px]" />
            </div>
          </button>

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
    </div>
  );
}
