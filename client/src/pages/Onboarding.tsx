import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight, UtensilsCrossed, Palette, Sparkles, ShoppingBag, Calendar, Gem } from "lucide-react";
import lightMap from "@assets/generated_images/cream_and_white_minimalist_map_of_manhattan.png";

const categories = [
  { id: 'eat-drink', label: 'Eat & Drink', icon: UtensilsCrossed },
  { id: 'arts-culture', label: 'Arts & Culture', icon: Palette },
  { id: 'beauty-wellness', label: 'Beauty & Wellness', icon: Sparkles },
  { id: 'shops-boutiques', label: 'Shops & Boutiques', icon: ShoppingBag },
  { id: 'experiences-events', label: 'Experiences & Events', icon: Calendar },
  { id: 'hidden-gems', label: 'Hidden Gems', icon: Gem },
];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      setLocation("/home");
    }
  };

  return (
    <div className="relative w-full h-full bg-[#fdfbf7] overflow-hidden flex flex-col justify-end">
      {/* Tailr Logo - Top Left */}
      <div className="absolute top-6 left-6 z-20">
        <span className="text-2xl font-display font-bold tracking-tight text-[#9B2335]">Tailr</span>
      </div>

      {/* Background Image with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={lightMap} 
          alt="Background" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#fdfbf7] via-[#fdfbf7]/80 to-transparent" />
      </div>

      <div className="relative z-10 p-8 pb-12 w-full max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold text-black leading-tight">
                Your Taste. Your Spots.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9B2335] to-[#C84B5C]">
                  Tailr Finds Them.
                </span>
              </h1>
              <p className="text-gray-500 text-base">
                Social navigator built for your city life. Curated spots, just for you.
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
              <h1 className="text-2xl font-display font-bold text-gray-800 text-center leading-snug">
                Let Tailr guide you —<br />
                <span className="text-[#9B2335]">what do you need today?</span>
              </h1>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isSelected = selectedCategories.includes(category.id);
                  return (
                    <button 
                      key={category.id}
                      onClick={() => {
                        setSelectedCategories(prev => 
                          prev.includes(category.id) 
                            ? prev.filter(id => id !== category.id)
                            : [...prev, category.id]
                        );
                      }}
                      className={`p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md ${
                        isSelected 
                          ? 'ring-2 ring-[#9B2335] shadow-md' 
                          : 'border border-gray-100'
                      }`}
                      data-testid={`category-${category.id}`}
                    >
                      <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        isSelected ? 'bg-[#9B2335]' : 'bg-gray-50'
                      }`}>
                        <Icon className={`h-5 w-5 ${isSelected ? 'text-white' : 'text-[#9B2335]'}`} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{category.label}</span>
                    </button>
                  );
                })}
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
              <h1 className="text-3xl font-display font-bold text-black">
                Let AI Guide You
              </h1>
              <p className="text-gray-600">
                Our intelligent chatbot learns your taste to recommend the perfect spot for any occasion.
              </p>
              <div className="p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                <div className="flex gap-3 items-center mb-3">
                   <div className="w-8 h-8 rounded-full bg-[#9B2335]/20 flex items-center justify-center text-[#9B2335] text-xs font-bold">AI</div>
                   <div className="text-sm text-black">"I found a hidden jazz bar in Soho matching your criteria."</div>
                </div>
                <div className="flex gap-3 items-center justify-end">
                   <div className="text-sm text-white bg-black px-3 py-2 rounded-2xl rounded-tr-sm">Perfect, take me there.</div>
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
                  i === step ? 'w-8 bg-[#9B2335]' : 'w-1.5 bg-black/20'
                }`} 
              />
            ))}
          </div>
          
          <Button 
            onClick={handleNext}
            className="rounded-full h-14 w-14 p-0 bg-black text-white hover:bg-gray-800"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
