import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import MapView from "@/components/Map/MapView";
import ChatInterface from "@/components/Chat/ChatInterface";
import { usePlaces, CITIES, useUnreadCount, usePlacePhotos, type Place, type City } from "@/lib/api";
import { useCurrentUser } from "@/lib/userContext";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Navigation, MapIcon, Heart, PlusCircle, User, ChevronDown, MapPin, Compass, Search, ChevronLeft, ChevronRight, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TailrLogo, TailrIcon } from "@/components/ui/TailrLogo";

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

function findNearestCity(lat: number, lon: number): City {
  let nearest = CITIES[0];
  let minDistance = Infinity;
  
  for (const city of CITIES) {
    const distance = getDistance(lat, lon, city.center[0], city.center[1]);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = city;
    }
  }
  
  return nearest;
}

export default function Home() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const [selectedCity, setSelectedCity] = useState<City>(CITIES[0]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(selectedCity.center);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const hasAutoDetected = useRef(false);

  const { data: places = [], isLoading } = usePlaces(selectedCity.id);
  const { data: unreadData } = useUnreadCount(currentUser?.id || '');

  // Auto-detect location on first load
  useEffect(() => {
    if (hasAutoDetected.current) return;
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setUserLocation([lat, lon]);
          
          // Find nearest city and select it
          const nearestCity = findNearestCity(lat, lon);
          setSelectedCity(nearestCity);
          
          // Center on user's actual location
          setMapCenter([lat, lon]);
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

  // Update map center when city changes manually
  useEffect(() => {
    if (!hasAutoDetected.current) return;
    
    // If user manually changes city, center on city (not user location)
    if (!userLocation || getDistance(userLocation[0], userLocation[1], selectedCity.center[0], selectedCity.center[1]) > 100) {
      setMapCenter(selectedCity.center);
    }
    setSelectedPlace(null);
  }, [selectedCity]);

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
    <div className="relative w-full h-full overflow-hidden bg-background flex flex-col">
      
      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        <div className="w-full h-full relative">
          {/* Header / Branding */}
          <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-white/90 to-transparent">
            <div className="flex items-center justify-between">
              <TailrLogo size="md" />
              
              <div className="flex items-center gap-2">
                {/* Search Button */}
                <button
                  onClick={() => navigate('/search')}
                  className="flex items-center justify-center w-10 h-10 bg-white/90 backdrop-blur-md rounded-full shadow-sm border border-gray-100 transition-all hover:shadow-md"
                  data-testid="button-search"
                >
                  <Search className="h-5 w-5 text-gray-600" />
                </button>
                
                {/* City Selector */}
                <div className="relative">
                <button
                  onClick={() => setShowCityPicker(!showCityPicker)}
                  className="flex items-center gap-2 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-gray-100 transition-all hover:shadow-md"
                  data-testid="button-city-selector"
                >
                  <MapPin className="h-4 w-4 text-[#9B2335]" />
                  <span className="text-sm font-medium text-gray-800">{selectedCity.name}</span>
                  <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${showCityPicker ? 'rotate-180' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {showCityPicker && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden min-w-[200px] z-50"
                    >
                      {CITIES.map((city) => (
                        <button
                          key={city.id}
                          onClick={() => {
                            setSelectedCity(city);
                            setShowCityPicker(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                            selectedCity.id === city.id ? 'bg-[#9B2335]/5' : ''
                          }`}
                          data-testid={`city-option-${city.id}`}
                        >
                          <MapPin className={`h-4 w-4 ${selectedCity.id === city.id ? 'text-[#9B2335]' : 'text-gray-400'}`} />
                          <span className={`text-sm font-medium ${selectedCity.id === city.id ? 'text-[#9B2335]' : 'text-gray-700'}`}>
                            {city.name}
                          </span>
                          {selectedCity.id === city.id && (
                            <div className="ml-auto w-2 h-2 rounded-full bg-[#9B2335]" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              </div>
            </div>
          </div>
          
          <MapView 
            places={places}
            selectedPlaceId={selectedPlace?.id}
            onSelectPlace={handlePlaceSelect}
            center={mapCenter}
          />
          
          <ChatInterface 
            onPlaceSelect={handlePlaceSelect} 
            places={places}
          />
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="h-16 bg-white border-t border-black/5 flex items-center justify-around px-4 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.02)] rounded-t-3xl">
        <button 
          onClick={() => {}}
          className="flex flex-col items-center gap-1 text-[#9B2335]"
          data-testid="nav-explore"
        >
          <MapIcon className="h-6 w-6 stroke-[2.5px]" />
          <span className="text-[10px] font-medium tracking-wide">Explore</span>
        </button>
        
        <button 
          onClick={() => navigate('/discovery')}
          className="flex flex-col items-center gap-1 text-gray-400"
          data-testid="nav-discover"
        >
          <Compass className="h-6 w-6 stroke-2" />
          <span className="text-[10px] font-medium tracking-wide">Discover</span>
        </button>
        
        <button 
          onClick={() => navigate('/checkin')}
          className="flex flex-col items-center justify-center -mt-4"
          data-testid="nav-checkin"
        >
          <div className="w-14 h-14 bg-[#9B2335] rounded-full flex items-center justify-center shadow-lg">
            <PlusCircle className="h-7 w-7 text-white" />
          </div>
        </button>
        
        <button 
          onClick={() => navigate('/feed')}
          className="flex flex-col items-center gap-1 text-gray-400"
          data-testid="nav-feed"
        >
          <Heart className="h-6 w-6 stroke-2" />
          <span className="text-[10px] font-medium tracking-wide">Feed</span>
        </button>
        
        <button 
          onClick={() => navigate('/profile')}
          className="flex flex-col items-center gap-1 text-gray-400 relative"
          data-testid="nav-profile"
        >
          <User className="h-6 w-6 stroke-2" />
          <span className="text-[10px] font-medium tracking-wide">Profile</span>
          {(unreadData?.count || 0) > 0 && (
            <div className="absolute -top-1 right-0 w-4 h-4 bg-[#9B2335] rounded-full flex items-center justify-center">
              <span className="text-[8px] text-white font-bold">{unreadData?.count}</span>
            </div>
          )}
        </button>
      </div>

      {/* Place Detail Overlay (Bottom Sheet Style) */}
      <AnimatePresence>
        {selectedPlace && (
          <PlaceDetailSheet 
            place={selectedPlace} 
            onClose={() => setSelectedPlace(null)}
            onDirections={handleDirections}
            onCheckin={() => navigate('/checkin')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PlaceDetailSheet({ place, onClose, onDirections, onCheckin }: { 
  place: Place; 
  onClose: () => void;
  onDirections: () => void;
  onCheckin: () => void;
}) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const { data: photosData, isLoading: loadingPhotos } = usePlacePhotos(place.id);
  
  const allPhotos = [
    { url: place.image, attribution: '' },
    ...(photosData?.photos || [])
  ];
  
  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % allPhotos.length);
  };
  
  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="absolute bottom-0 left-0 right-0 z-[600] bg-white border-t border-black/5 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-0 overflow-hidden max-h-[70vh] md:max-w-md md:left-1/2 md:-translate-x-1/2 md:bottom-4 md:rounded-3xl md:border mb-16 md:mb-4"
    >
      {/* Photo Gallery */}
      <div className="relative h-56">
        <img 
          src={allPhotos[currentPhotoIndex]?.url || place.image} 
          alt={place.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        
        {/* Photo Navigation */}
        {allPhotos.length > 1 && (
          <>
            <button
              onClick={prevPhoto}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
              data-testid="button-prev-photo"
            >
              <ChevronLeft className="h-5 w-5 text-gray-700" />
            </button>
            <button
              onClick={nextPhoto}
              className="absolute right-14 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
              data-testid="button-next-photo"
            >
              <ChevronRight className="h-5 w-5 text-gray-700" />
            </button>
          </>
        )}

        {/* Photo Counter */}
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          {loadingPhotos ? (
            <div className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full">
              <span className="text-white text-xs">Loading photos...</span>
            </div>
          ) : allPhotos.length > 1 && (
            <div className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1.5">
              <Image className="h-3 w-3 text-white" />
              <span className="text-white text-xs font-medium">{currentPhotoIndex + 1} / {allPhotos.length}</span>
            </div>
          )}
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-4 right-4 bg-white/80 backdrop-blur-md text-black hover:bg-white rounded-full shadow-sm"
          onClick={onClose}
          data-testid="button-close-place"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Photo Thumbnails */}
      {allPhotos.length > 1 && (
        <div className="flex gap-1.5 px-4 py-2 overflow-x-auto hide-scrollbar bg-gray-50">
          {allPhotos.slice(0, 8).map((photo, index) => (
            <button
              key={index}
              onClick={() => setCurrentPhotoIndex(index)}
              className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                currentPhotoIndex === index ? 'border-[#9B2335]' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={photo.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
          {allPhotos.length > 8 && (
            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
              <span className="text-xs text-gray-500 font-medium">+{allPhotos.length - 8}</span>
            </div>
          )}
        </div>
      )}

      <div className="p-5 bg-white">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h2 className="text-2xl font-display font-bold text-black mb-1" data-testid="text-place-name">
              {place.name}
            </h2>
            <p className="text-gray-500 text-sm uppercase tracking-widest">{place.type}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 bg-[#9B2335]/10 px-2 py-1 rounded-lg">
              <Star className="h-3 w-3 text-[#9B2335] fill-[#9B2335]" />
              <span className="text-[#9B2335] font-bold text-sm">{place.rating}</span>
            </div>
            <span className="text-gray-400 text-xs">{place.price}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 my-3">
          {place.tags.map(tag => (
            <span key={tag} className="px-2 py-1 rounded-md bg-gray-100 text-xs text-gray-600 border border-gray-200">
              {tag}
            </span>
          ))}
        </div>

        <p className="text-gray-600 leading-relaxed text-sm mb-4">
          {place.description}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={onDirections}
            className="w-full bg-[#9B2335] text-white hover:bg-[#9B2335]/90 font-medium"
            data-testid="button-directions"
          >
            <Navigation className="h-4 w-4 mr-2" />
            Directions
          </Button>
          <Button 
            onClick={onCheckin}
            variant="outline" 
            className="w-full border-gray-200 text-black hover:bg-gray-50"
            data-testid="button-checkin"
          >
            Check In
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
