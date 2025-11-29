import { useState } from "react";
import { useLocation } from "wouter";
import MapView from "@/components/Map/MapView";
import ChatInterface from "@/components/Chat/ChatInterface";
import { PLACES, Place } from "@/lib/mockData";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Navigation, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.730610, -73.935242]);

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    setMapCenter(place.coordinates);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-background">
      {/* Background Map */}
      <div className="absolute inset-0 z-0">
        <MapView 
          places={PLACES} 
          selectedPlaceId={selectedPlace?.id}
          onSelectPlace={handlePlaceSelect}
          center={mapCenter}
        />
      </div>

      {/* Header / Branding - Fade out on scroll/map interaction could be cool, keeping it static for now */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <h1 className="text-2xl font-display font-bold text-white tracking-wider">
          URBAN<span className="text-accent">NAV</span>
        </h1>
      </div>

      {/* Chat Interface Overlay */}
      <ChatInterface 
        onPlaceSelect={handlePlaceSelect} 
        places={PLACES}
      />

      {/* Place Detail Overlay (Bottom Sheet Style) */}
      <AnimatePresence>
        {selectedPlace && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 z-[600] bg-[#0a0a0a] border-t border-white/10 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] p-0 overflow-hidden max-h-[60vh] md:max-w-md md:left-1/2 md:-translate-x-1/2 md:bottom-4 md:rounded-3xl md:border"
          >
            <div className="relative h-48">
              <img 
                src={selectedPlace.image} 
                alt={selectedPlace.name} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white hover:bg-black/70 rounded-full"
                onClick={() => setSelectedPlace(null)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 -mt-12 relative">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-1">{selectedPlace.name}</h2>
                  <p className="text-gray-400 text-sm uppercase tracking-widest">{selectedPlace.type}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1 bg-primary/20 px-2 py-1 rounded-lg border border-primary/20">
                    <Star className="h-3 w-3 text-primary fill-primary" />
                    <span className="text-primary font-bold text-sm">{selectedPlace.rating}</span>
                  </div>
                  <span className="text-gray-500 text-xs">{selectedPlace.price}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 my-4">
                {selectedPlace.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 rounded-md bg-white/5 text-xs text-gray-300 border border-white/5">
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-gray-300 leading-relaxed text-sm mb-6">
                {selectedPlace.description}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <Button className="w-full bg-white text-black hover:bg-gray-200 font-medium">
                  <Navigation className="h-4 w-4 mr-2" />
                  Directions
                </Button>
                <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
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
