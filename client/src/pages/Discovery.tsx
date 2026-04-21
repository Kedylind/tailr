import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { ArrowLeft, Heart, X, MapPin, Star, Info, Check, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/lib/userContext";
import { usePlaces, useSavePlace, CITIES, type Place } from "@/lib/api";

const DAILY_SWIPE_LIMIT = 20;

export default function Discovery() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const [selectedCity, setSelectedCity] = useState(CITIES[0].id);
  const [deck, setDeck] = useState<Place[]>([]);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const [likedCount, setLikedCount] = useState(0);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [swipesRemaining, setSwipesRemaining] = useState(DAILY_SWIPE_LIMIT);
  const [swipeResetsAt, setSwipeResetsAt] = useState<Date | null>(null);
  const [showLimitReached, setShowLimitReached] = useState(false);
  
  const { data: places = [] } = usePlaces(selectedCity);
  const savePlace = useSavePlace();

  const fetchSwipeStatus = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const response = await fetch(`/api/users/${currentUser.id}/swipes`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setSwipesRemaining(data.swipesRemaining);
        setSwipeResetsAt(data.resetsAt ? new Date(data.resetsAt) : null);
      }
    } catch (error) {
      console.error('Error fetching swipe status:', error);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    fetchSwipeStatus();
  }, [fetchSwipeStatus]);

  useEffect(() => {
    if (places.length > 0) {
      const shuffled = [...places].sort(() => Math.random() - 0.5);
      setDeck(shuffled);
      setLikedCount(0);
    }
  }, [places]);

  const currentPlace = deck[0];
  const nextPlace = deck[1];
  const cardsRemaining = deck.length;

  const handleSwipe = async (swipeDirection: 'left' | 'right') => {
    if (!currentPlace || !currentUser) return;
    
    if (swipesRemaining <= 0) {
      setShowLimitReached(true);
      return;
    }
    
    try {
      const response = await fetch(`/api/users/${currentUser.id}/swipes`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (!data.success) {
          setSwipesRemaining(0);
          setSwipeResetsAt(data.resetsAt ? new Date(data.resetsAt) : null);
          setShowLimitReached(true);
          return;
        }
        setSwipesRemaining(data.swipesRemaining);
        setSwipeResetsAt(data.resetsAt ? new Date(data.resetsAt) : null);
      }
    } catch (error) {
      console.error('Error using swipe:', error);
    }
    
    setDirection(swipeDirection);
    
    if (swipeDirection === 'right') {
      setLikedCount(prev => prev + 1);
      savePlace.mutate({ userId: currentUser.id, placeId: currentPlace.id });
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 1500);
    }
    
    setTimeout(() => {
      setDeck(prev => prev.slice(1));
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
    const shuffled = [...places].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setLikedCount(0);
  };

  const handleCityChange = (cityId: string) => {
    setSelectedCity(cityId);
    setDeck([]);
    setLikedCount(0);
  };

  const formatTimeRemaining = (resetDate: Date | null): string => {
    if (!resetDate) return '';
    const now = new Date();
    const diff = resetDate.getTime() - now.getTime();
    if (diff <= 0) return 'soon';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col">
      {/* Limit Reached Modal */}
      <AnimatePresence>
        {showLimitReached && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLimitReached(false)}
              className="fixed inset-0 bg-black/50 z-[60]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] bg-white rounded-3xl p-8 max-w-sm w-[90%] text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-10 w-10 text-amber-500" />
              </div>
              <h3 className="font-display font-bold text-2xl text-gray-900 mb-2">Daily Limit Reached</h3>
              <p className="text-gray-500 mb-4">
                You've used all your swipes for today! Come back later to discover more amazing spots.
              </p>
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-500 mb-1">Swipes reset in</p>
                <p className="text-2xl font-bold text-[#9B2335]">{formatTimeRemaining(swipeResetsAt)}</p>
              </div>
              <Button 
                onClick={() => {
                  setShowLimitReached(false);
                  navigate('/home');
                }}
                className="w-full bg-[#9B2335] hover:bg-[#7a1c2a] rounded-full"
              >
                Back to Map
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Saved Toast */}
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#9B2335] text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg"
          >
            <Check className="h-4 w-4" />
            <span className="text-sm font-medium">Saved to favorites!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#9B2335] italic text-xl">Discover</h1>
          <div className="flex items-center gap-3">
            {/* Swipes Remaining */}
            <div className="flex items-center gap-1 bg-amber-50 px-3 py-1 rounded-full">
              <Zap className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-bold text-amber-600">{swipesRemaining}</span>
            </div>
            {/* Liked Counter */}
            <div className="flex items-center gap-1 bg-[#9B2335]/10 px-3 py-1 rounded-full">
              <Heart className="h-4 w-4 text-[#9B2335] fill-[#9B2335]" />
              <span className="text-sm font-bold text-[#9B2335]">{likedCount}</span>
            </div>
          </div>
        </div>
        
        {/* City Tabs */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto hide-scrollbar">
          {CITIES.map(city => (
            <button
              key={city.id}
              onClick={() => handleCityChange(city.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCity === city.id 
                  ? 'bg-[#9B2335] text-white' 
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
        {cardsRemaining === 0 ? (
          <div className="text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="font-bold text-xl text-gray-900 mb-2">You've seen them all!</h3>
            <p className="text-gray-500 mb-4">You've discovered all venues in {CITIES.find(c => c.id === selectedCity)?.name}</p>
            <p className="text-sm text-gray-400 mb-6">Saved {likedCount} venues</p>
            <Button onClick={resetDiscovery} className="bg-[#9B2335]">
              Start Over
            </Button>
          </div>
        ) : (
          <div className="relative w-full max-w-sm aspect-[3/4]">
            {/* Background Card */}
            {nextPlace && (
              <div className="absolute inset-0 bg-white rounded-3xl shadow-lg scale-95 opacity-50">
                <img 
                  src={nextPlace.image} 
                  alt=""
                  className="w-full h-[60%] object-cover rounded-t-3xl opacity-30"
                />
              </div>
            )}

            {/* Current Card */}
            <AnimatePresence mode="popLayout">
              {currentPlace && (
                <motion.div
                  key={currentPlace.id}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 1,
                    x: direction === 'left' ? -400 : direction === 'right' ? 400 : 0,
                    rotate: direction === 'left' ? -30 : direction === 'right' ? 30 : 0
                  }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={handleDragEnd}
                  className="absolute inset-0 bg-white rounded-3xl shadow-xl overflow-hidden cursor-grab active:cursor-grabbing"
                  data-testid={`card-${currentPlace.id}`}
                >
                  {/* Like/Pass Overlay Indicators */}
                  <motion.div
                    className="absolute inset-0 bg-green-500/30 z-10 flex items-center justify-center rounded-3xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: direction === 'right' ? 1 : 0 }}
                  >
                    <div className="bg-white rounded-full p-4">
                      <Heart className="h-12 w-12 text-green-500 fill-green-500" />
                    </div>
                  </motion.div>
                  <motion.div
                    className="absolute inset-0 bg-red-500/30 z-10 flex items-center justify-center rounded-3xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: direction === 'left' ? 1 : 0 }}
                  >
                    <div className="bg-white rounded-full p-4">
                      <X className="h-12 w-12 text-red-500" />
                    </div>
                  </motion.div>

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

                    {(() => {
                      const { communityRating, reviewCount } = currentPlace;
                      if (communityRating == null || reviewCount == null || reviewCount === 0) return null;
                      return (
                        <div className="flex items-center gap-1.5 mt-2" data-testid={`community-rating-${currentPlace.id}`}>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                className={`h-3.5 w-3.5 ${star <= Math.round(communityRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 fill-gray-300'}`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-semibold text-gray-700">{communityRating.toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})</span>
                        </div>
                      );
                    })()}
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      {currentPlace.tags.map(tag => (
                        <span 
                          key={tag} 
                          className="px-3 py-1 bg-[#9B2335]/10 text-[#9B2335] text-xs rounded-full font-medium"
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
      {cardsRemaining > 0 && (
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
            className="w-16 h-16 bg-[#9B2335] rounded-full shadow-lg flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
            data-testid="button-like"
          >
            <Heart className="h-8 w-8 text-white" />
          </motion.button>
        </div>
      )}

      {/* Progress */}
      {cardsRemaining > 0 && (
        <div className="px-6 pb-6">
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#9B2335] transition-all duration-300"
              style={{ width: `${((places.length - cardsRemaining) / places.length) * 100}%` }}
            />
          </div>
          <div className="text-center text-xs text-gray-400 mt-2">
            {places.length - cardsRemaining + 1} of {places.length}
          </div>
        </div>
      )}
    </div>
  );
}
