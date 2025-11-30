import { useState } from "react";
import { useLocation } from "wouter";
import MapView from "@/components/Map/MapView";
import ChatInterface from "@/components/Chat/ChatInterface";
import StoriesView from "@/components/Social/StoriesView";
import { usePlaces, type Place } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Navigation, MapIcon, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.730610, -73.935242]);
  const [currentView, setCurrentView] = useState<'map' | 'stories'>('map');

  const { data: places = [], isLoading } = usePlaces();

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    setMapCenter([place.latitude, place.longitude]);
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#fdfbf7]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#000080] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading TAILR...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-background flex flex-col">
      
      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        {currentView === 'map' ? (
          <div className="w-full h-full relative">
             {/* Header / Branding - Only show on Map view */}
            <div className="absolute top-0 left-0 right-0 z-10 p-6 bg-gradient-to-b from-white/80 to-transparent pointer-events-none">
              <h1 className="text-2xl font-display font-bold tracking-wider text-[#000080] italic">
                TAILR
              </h1>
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
        ) : (
          <StoriesView />
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="h-16 bg-white border-t border-black/5 flex items-center justify-around px-6 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <button 
          onClick={() => setCurrentView('map')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'map' ? 'text-[#000080]' : 'text-gray-400'}`}
        >
          <MapIcon className={`h-6 w-6 ${currentView === 'map' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-[10px] font-medium tracking-wide">Explore</span>
        </button>
        
        <button 
          onClick={() => setCurrentView('stories')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'stories' ? 'text-[#000080]' : 'text-gray-400'}`}
        >
          <Users className={`h-6 w-6 ${currentView === 'stories' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-[10px] font-medium tracking-wide">Social</span>
        </button>
      </div>

      {/* Place Detail Overlay (Bottom Sheet Style) - Only show in Map View */}
      <AnimatePresence>
        {currentView === 'map' && selectedPlace && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 z-[600] bg-white border-t border-black/5 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-0 overflow-hidden max-h-[60vh] md:max-w-md md:left-1/2 md:-translate-x-1/2 md:bottom-4 md:rounded-3xl md:border mb-16 md:mb-4"
          >
            <div className="relative h-48">
              <img 
                src={selectedPlace.image} 
                alt={selectedPlace.name} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4 bg-white/80 backdrop-blur-md text-black hover:bg-white rounded-full shadow-sm"
                onClick={() => setSelectedPlace(null)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 -mt-12 relative bg-white rounded-t-3xl">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-2xl font-display font-bold text-black mb-1">{selectedPlace.name}</h2>
                  <p className="text-gray-500 text-sm uppercase tracking-widest">{selectedPlace.type}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-lg">
                    <Star className="h-3 w-3 text-primary fill-primary" />
                    <span className="text-primary font-bold text-sm">{selectedPlace.rating}</span>
                  </div>
                  <span className="text-gray-400 text-xs">{selectedPlace.price}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 my-4">
                {selectedPlace.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 rounded-md bg-gray-100 text-xs text-gray-600 border border-gray-200">
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-gray-600 leading-relaxed text-sm mb-6">
                {selectedPlace.description}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <Button className="w-full bg-black text-white hover:bg-gray-800 font-medium">
                  <Navigation className="h-4 w-4 mr-2" />
                  Directions
                </Button>
                <Button variant="outline" className="w-full border-gray-200 text-black hover:bg-gray-50">
                  Book Table
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
