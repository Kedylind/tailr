import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import neonMap from "@assets/generated_images/dark_mode_stylized_map_of_manhattan_with_neon_street_lines.png";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      setLocation("/home");
    }
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex flex-col justify-end">
      {/* Background Image with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={neonMap} 
          alt="Background" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
      </div>

      <div className="relative z-10 p-8 pb-12 w-full max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
                Discover the <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500 animate-pulse">
                  City's Pulse
                </span>
              </h1>
              <p className="text-gray-400 text-lg">
                A social navigator for the modern urban explorer. Curated spots, just for you.
              </p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-display font-bold text-white">
                What's your <br /> vibe tonight?
              </h1>
              <div className="grid grid-cols-2 gap-3">
                {['Speakeasy', 'Rooftop', 'Underground', 'Luxury', 'Chill', 'High Energy'].map((tag) => (
                  <button 
                    key={tag}
                    className="p-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm hover:bg-accent/20 hover:border-accent transition-colors text-left"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-display font-bold text-white">
                Let AI Guide You
              </h1>
              <p className="text-gray-400">
                Our intelligent chatbot learns your taste to recommend the perfect spot for any occasion.
              </p>
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex gap-3 items-center mb-3">
                   <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">AI</div>
                   <div className="text-sm text-white">"I found a hidden jazz bar in Soho matching your criteria."</div>
                </div>
                <div className="flex gap-3 items-center justify-end">
                   <div className="text-sm text-white bg-primary px-3 py-2 rounded-2xl rounded-tr-sm">Perfect, take me there.</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between">
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-8 bg-accent' : 'w-1.5 bg-white/20'
                }`} 
              />
            ))}
          </div>
          
          <Button 
            onClick={handleNext}
            className="rounded-full h-14 w-14 p-0 bg-white text-black hover:bg-gray-200"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
