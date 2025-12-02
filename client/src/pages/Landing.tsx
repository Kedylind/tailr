import { motion } from "framer-motion";
import { MapPin, Users, Compass, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function Landing() {
  const [, navigate] = useLocation();
  
  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-[#fdfbf7]">
      {/* Background Map - Blurred with Gradient */}
      <div className="absolute inset-0 z-0">
        <MapContainer 
          center={[40.730610, -73.935242]} 
          zoom={13} 
          scrollWheelZoom={false}
          zoomControl={false}
          dragging={false}
          doubleClickZoom={false}
          touchZoom={false}
          className="w-full h-full"
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
        </MapContainer>
        {/* Blur overlay */}
        <div className="absolute inset-0 backdrop-blur-[6px]" />
        {/* Gradient overlay - cream fading effect */}
        <div className="absolute inset-0 bg-[#fdfbf7]/90" />
      </div>

      {/* Content - Center Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-sm"
        >
          <h1 className="font-display text-5xl font-bold text-gray-900 mb-2 tracking-tight -mt-12">
            TAILR
          </h1>
          <p className="text-gray-600 text-lg mb-16">
            Your personal guide to the city
          </p>
          
          <div className="space-y-4">
            <FeatureRow 
              icon={<Compass className="h-5 w-5" />}
              title="Discover hidden gems"
              description="Curated spots from locals and tastemakers"
            />
            <FeatureRow 
              icon={<Users className="h-5 w-5" />}
              title="Connect with friends"
              description="Share your favorites and follow what's trending"
            />
            <FeatureRow 
              icon={<Star className="h-5 w-5" />}
              title="Earn rewards"
              description="Play games and unlock exclusive recommendations"
            />
          </div>
        </motion.div>
      </div>
      
      {/* Bottom Section - Buttons */}
      <div className="px-6 pb-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-sm mx-auto text-center"
        >
          <Button
            onClick={() => navigate("/signup")}
            className="w-full bg-[#7a1c2a] hover:bg-[#7a1c2a] text-white rounded-full py-6 text-[16px] text-center font-medium shadow-lg"
            data-testid="button-signup"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          
          <p className="text-xs text-gray-500 mt-4">
            Already have an account?{" "}
            <button 
              onClick={() => navigate("/login")}
              className="text-[#9B2335] hover:underline font-medium"
              data-testid="button-login"
            >
              Sign In
            </button>
          </p>
        </motion.div>
      </div>
      
      <div className="p-4 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
          <MapPin className="h-4 w-4" />
          <span>NYC &middot; Coming to more cities soon</span>
        </div>
      </div>

      {/* Leaflet styles */}
      <style>{`
        .leaflet-container {
          background: #fdfbf7 !important;
        }
        .leaflet-tile-pane {
          filter: sepia(15%) saturate(90%) brightness(102%) !important;
        }
        .leaflet-control-attribution {
          display: none !important;
        }
      `}</style>
    </div>
  );
}

function FeatureRow({ icon, title, description }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="flex items-start gap-4 text-left bg-white/60 backdrop-blur-sm rounded-2xl p-3 border border-white/40"
    >
      <div className="w-10 h-10 rounded-full bg-[#9B2335]/10 flex items-center justify-center text-[#9B2335] flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="text-[#820000] bg-[transparent] text-[18px] font-bold">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </motion.div>
  );
}
