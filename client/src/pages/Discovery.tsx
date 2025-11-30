import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { ArrowLeft, Heart, X, Bookmark, MapPin, Star, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/lib/userContext";
import { usePlaces, useSavePlace, CITIES, type Place } from "@/lib/api";

export default function Discovery() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const [selectedCity, setSelectedCity] = useState(CITIES[0].id);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const [likedPlaces, setLikedPlaces] = useState<Set<string>>(new Set());
  
  const { data: places = [] } = usePlaces(selectedCity);
  const savePlace = useSavePlace();

  const shuffledPlaces = useMemo(() => {
    return [...places].sort(() => Math.random() - 0.5);
  }, [places]);

  const currentPlace = shuffledPlaces[currentIndex];
  const nextPlace = shuffledPlaces[currentIndex + 1];

  const handleSwipe = (swipeDirection: 'left' | 'right') => {
    setDirection(swipeDirection);
    
    if (swipeDirection === 'right' && currentPlace && currentUser) {
      setLikedPlaces(prev => new Set(Array.from(prev).concat([currentPlace.id])));
      savePlace.mutate({ userId: currentUser.id, placeId: currentPlace.id });
    }
    
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setDirection(null);
    }, 300);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      handleSwipe('right');
    } else if (info.offset.x < -100) {
      handleSwipe('left');
    }
  };

  const resetDiscovery = () => {
    setCurrentIndex(0);
    setLikedPlaces(new Set());
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#000080] italic text-xl">Discover</h1>
          <div className="w-9" />
        </div>
        
        {/* City Tabs */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto hide-scrollbar">
          {CITIES.map(city => (
            <button
              key={city.id}
              onClick={() => { setSelectedCity(city.id); setCurrentIndex(0); }}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCity === city.id 
                  ? 'bg-[#000080] text-white' 
                  : 'bg-gray-100 text-gray-600'
              }`}
              data-testid={`city-${city.id}`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {/* Card Stack */}
      <div className="flex-1 flex items-center justify-center p-6">
        {currentIndex >= shuffledPlaces.length ? (
          <div className="text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="font-bold text-xl text-gray-900 mb-2">You've seen them all!</h3>
            <p className="text-gray-500 mb-4">You've discovered all venues in {CITIES.find(c => c.id === selectedCity)?.name}</p>
            <p className="text-sm text-gray-400 mb-6">Saved {likedPlaces.size} venues</p>
            <Button onClick={resetDiscovery} className="bg-[#000080]">
              Start Over
            </Button>
          </div>
        ) : (
          <div className="relative w-full max-w-sm aspect-[3/4]">
            {/* Background Card */}
            {nextPlace && (
              <div className="absolute inset-0 bg-white rounded-3xl shadow-lg scale-95 opacity-50" />
            )}

            {/* Current Card */}
            <AnimatePresence mode="wait">
              {currentPlace && (
                <motion.div
                  key={currentPlace.id}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 1,
                    x: direction === 'left' ? -300 : direction === 'right' ? 300 : 0,
                    rotate: direction === 'left' ? -20 : direction === 'right' ? 20 : 0
                  }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={handleDragEnd}
                  className="absolute inset-0 bg-white rounded-3xl shadow-xl overflow-hidden cursor-grab active:cursor-grabbing"
                  data-testid={`card-${currentPlace.id}`}
                >
                  {/* Image */}
                  <div className="relative h-[60%]">
                    <img 
                      src={currentPlace.image} 
                      alt={currentPlace.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Rating Badge */}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold text-gray-900">{currentPlace.rating}</span>
                    </div>

                    {/* Info at bottom of image */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h2 className="text-2xl font-bold text-white mb-1">{currentPlace.name}</h2>
                      <div className="flex items-center gap-2 text-white/90">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{currentPlace.type} • {currentPlace.price}</span>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 h-[40%] flex flex-col">
                    <p className="text-gray-600 text-sm flex-1 line-clamp-3">
                      {currentPlace.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      {currentPlace.tags.map(tag => (
                        <span 
                          key={tag} 
                          className="px-3 py-1 bg-[#000080]/10 text-[#000080] text-xs rounded-full font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {currentIndex < shuffledPlaces.length && (
        <div className="flex items-center justify-center gap-6 p-6 pb-10">
          <motion.button
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-100"
            whileTap={{ scale: 0.9 }}
            data-testid="button-pass"
          >
            <X className="h-8 w-8 text-gray-400" />
          </motion.button>
          
          <motion.button
            onClick={() => currentPlace && navigate(`/home`)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-100"
            whileTap={{ scale: 0.9 }}
            data-testid="button-info"
          >
            <Info className="h-6 w-6 text-gray-400" />
          </motion.button>
          
          <motion.button
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 bg-[#000080] rounded-full shadow-lg flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
            data-testid="button-like"
          >
            <Heart className="h-8 w-8 text-white" />
          </motion.button>
        </div>
      )}

      {/* Progress */}
      {currentIndex < shuffledPlaces.length && (
        <div className="px-6 pb-6">
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#000080] transition-all duration-300"
              style={{ width: `${(currentIndex / shuffledPlaces.length) * 100}%` }}
            />
          </div>
          <div className="text-center text-xs text-gray-400 mt-2">
            {currentIndex + 1} of {shuffledPlaces.length}
          </div>
        </div>
      )}
    </div>
  );
}
