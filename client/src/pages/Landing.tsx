import { motion } from "framer-motion";
import { MapPin, Users, Compass, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Landing() {
  const [, navigate] = useLocation();
  
  return (
    <div className="h-full flex flex-col bg-[#FDFBF7] overflow-y-auto">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-sm"
        >
          <h1 className="font-display text-5xl font-bold text-gray-900 mb-2 tracking-tight">
            TAILR
          </h1>
          <p className="text-gray-500 text-lg mb-8">
            Your personal guide to the city
          </p>
          
          <div className="space-y-4 mb-12">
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

          <Button
            onClick={() => navigate("/signup")}
            className="w-full bg-[#9B2335] hover:bg-[#7a1c2a] text-white rounded-full py-6 text-lg font-medium shadow-lg"
            data-testid="button-signup"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          
          <p className="text-xs text-gray-400 mt-4">
            Already have an account?{" "}
            <button 
              onClick={() => navigate("/login")}
              className="text-[#9B2335] hover:underline"
              data-testid="button-login"
            >
              Sign In
            </button>
          </p>
        </motion.div>
      </div>
      
      <div className="p-6 text-center">
        <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
          <MapPin className="h-4 w-4" />
          <span>NYC &middot; Coming to more cities soon</span>
        </div>
      </div>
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
      className="flex items-start gap-4 text-left"
    >
      <div className="w-10 h-10 rounded-full bg-[#9B2335]/10 flex items-center justify-center text-[#9B2335] flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-medium text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </motion.div>
  );
}
