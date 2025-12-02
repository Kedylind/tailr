import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, UtensilsCrossed, Palette, Sparkles, ShoppingBag, Calendar, Gem, MapPin, Bell, Wand2, Check, Frame, Microscope, Landmark, Home, Film, Sparkle, Baby, Star, Image, Heart } from "lucide-react";
import lightMap from "@assets/generated_images/cream_and_white_minimalist_map_of_manhattan.png";

const categories = [
  { id: 'eat-drink', label: 'Eat & Drink', icon: UtensilsCrossed },
  { id: 'arts-culture', label: 'Arts & Culture', icon: Palette },
  { id: 'beauty-wellness', label: 'Beauty & Wellness', icon: Sparkles },
  { id: 'shops-boutiques', label: 'Shops & Boutiques', icon: ShoppingBag },
  { id: 'experiences-events', label: 'Experiences & Events', icon: Calendar },
  { id: 'hidden-gems', label: 'Hidden Gems', icon: Gem },
];

const subcategories: Record<string, { label: string; symbol: string }[]> = {
  'eat-drink': [
    { label: 'Breakfast', symbol: '○' },
    { label: 'Coffee', symbol: '◐' },
    { label: 'Lunch', symbol: '◑' },
    { label: 'Date Night', symbol: '◈' },
    { label: 'Cocktails', symbol: '◇' },
    { label: 'Fine Dining', symbol: '◆' },
    { label: 'Wine', symbol: '◎' },
    { label: 'Brunch', symbol: '◉' },
    { label: 'Late Night', symbol: '●' },
  ],
  'arts-culture': [
    { label: 'Museums', symbol: '▣' },
    { label: 'Galleries', symbol: '▢' },
    { label: 'Jazz', symbol: '♪' },
    { label: 'Cinema', symbol: '▷' },
    { label: 'Theatre', symbol: '◐' },
    { label: 'Exhibitions', symbol: '◈' },
    { label: 'Architecture', symbol: '△' },
  ],
  'beauty-wellness': [
    { label: 'Haircut', symbol: '◇' },
    { label: 'Barbershop', symbol: '◆' },
    { label: 'Nails', symbol: '○' },
    { label: 'Spa', symbol: '◎' },
    { label: 'Massage', symbol: '◉' },
    { label: 'Skincare', symbol: '●' },
  ],
  'shops-boutiques': [
    { label: 'Fashion', symbol: '◇' },
    { label: 'Vintage', symbol: '◈' },
    { label: 'Books', symbol: '▢' },
    { label: 'Records', symbol: '◎' },
    { label: 'Interiors', symbol: '△' },
    { label: 'Concept', symbol: '◆' },
  ],
  'experiences-events': [
    { label: 'Concerts', symbol: '♪' },
    { label: 'Pop-ups', symbol: '◈' },
    { label: 'Parties', symbol: '◉' },
    { label: 'Shows', symbol: '◇' },
    { label: 'Workshops', symbol: '△' },
    { label: 'Festivals', symbol: '●' },
  ],
  'hidden-gems': [
    { label: 'Cozy Spots', symbol: '◎' },
    { label: 'Local Cafés', symbol: '○' },
    { label: 'Local Bars', symbol: '◐' },
    { label: 'Indie Shops', symbol: '▢' },
    { label: 'Secret Spots', symbol: '◈' },
  ],
};

const museumTypes = [
  { id: 'art-design', label: 'Art & Design', icon: Frame },
  { id: 'science-nature-tech', label: 'Science, Nature & Technology', icon: Microscope },
  { id: 'history-culture', label: 'History & Culture', icon: Landmark },
  { id: 'historic-houses', label: 'Historic Houses & Architecture', icon: Home },
  { id: 'film-theater', label: 'Film, Theater & Performing Arts', icon: Film },
  { id: 'experiential-pop', label: 'Experiential & Pop Culture', icon: Sparkle },
  { id: 'family-kids', label: 'Family & Kids', icon: Baby },
  { id: 'hidden-gems-niche', label: 'Hidden Gems & Niche Museums', icon: Star },
];

const galleryTypes = [
  { id: 'contemporary', label: 'Contemporary Art', icon: Sparkle },
  { id: 'modern', label: 'Modern Art', icon: Frame },
  { id: 'photography', label: 'Photography', icon: Image },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'blue-chip', label: 'Blue-Chip', icon: Gem },
  { id: 'emerging', label: 'Emerging Artist', icon: Star },
  { id: 'artist-run', label: 'Artist-Run Space', icon: Wand2 },
  { id: 'nonprofit', label: 'Nonprofit Art Space', icon: Heart },
];

const atmospheres = ['Cozy', 'Lively', 'Quiet', 'Upscale', 'Minimalist', 'Trendy'];
const budgets = ['Budget-Friendly', 'Moderate', 'Premium'];
const groupSizes = ['Solo', 'Couple', 'Friends', 'Group'];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [selectedMuseumType, setSelectedMuseumType] = useState<string | null>(null);
  const [selectedGalleryType, setSelectedGalleryType] = useState<string | null>(null);
  const [selectedAtmosphere, setSelectedAtmosphere] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedGroupSize, setSelectedGroupSize] = useState<string | null>(null);
  const [permissions, setPermissions] = useState({ location: false, notifications: false, personalize: false });
  const autoAdvanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const hasMuseumSelected = selectedSubcategories.includes('Museums');
  const hasGallerySelected = selectedSubcategories.includes('Galleries');
  const hasArtsSelected = hasMuseumSelected || hasGallerySelected;
  const totalSteps = 5;

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, [step]);

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      setLocation("/home");
    }
  };

  const handleBack = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0: return true;
      case 1: return selectedCategory !== null;
      case 2: return selectedSubcategories.length > 0;
      case 3: 
        if (hasMuseumSelected) {
          return selectedMuseumType !== null;
        }
        if (hasGallerySelected) {
          return selectedGalleryType !== null;
        }
        return selectedAtmosphere !== null || selectedBudget !== null || selectedGroupSize !== null;
      case 4: return true;
      default: return true;
    }
  };

  const selectedCategoryData = categories.find(c => c.id === selectedCategory);

  return (
    <div className="relative w-full h-full bg-[#fdfbf7] overflow-hidden flex flex-col">
      {/* Tailr Logo - Top Left */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-1.5">
        <span className="text-2xl logo-text font-semibold tracking-tight text-[#9B2335]">Tailr</span>
        <svg width="20" height="26" viewBox="0 0 24 31" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 19 12 19s12-10 12-19c0-6.627-5.373-12-12-12z" fill="#9B2335"/>
          <path d="M12 6l2 4.5 4.5 1.5-4.5 2L12 18.5l-2-4.5L5.5 12l4.5-2L12 6z" fill="#fdfbf7"/>
        </svg>
      </div>
      {/* Background Image with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={lightMap} 
          alt="Background" 
          className="w-full h-full object-cover opacity-80"
        />
        {/* Decorative street accent lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20" preserveAspectRatio="none">
          <line x1="10%" y1="20%" x2="40%" y2="35%" stroke="#9B2335" strokeWidth="1.5" />
          <line x1="60%" y1="15%" x2="85%" y2="30%" stroke="#9B2335" strokeWidth="1" />
          <line x1="25%" y1="40%" x2="55%" y2="55%" stroke="#9B2335" strokeWidth="1.5" />
          <line x1="70%" y1="45%" x2="95%" y2="60%" stroke="#9B2335" strokeWidth="1" />
          <line x1="5%" y1="55%" x2="35%" y2="70%" stroke="#9B2335" strokeWidth="1" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-[#fdfbf7] via-[#fdfbf7]/85 to-[#fdfbf7]/50" />
      </div>
      <div className="relative z-10 flex-1 flex flex-col justify-end p-6 pb-8 w-full max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {/* Step 0: Welcome */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold leading-tight text-[#2b2929]">
                Your Taste. Your Spots.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9B2335] to-[#C84B5C]">
                  Tailr Finds Them.
                </span>
              </h1>
              <p className="text-gray-500 text-base">The Social Urban Navigator built for your city life. Curated spots, tailored for you.</p>
            </motion.div>
          )}

          {/* Step 1: Category Selection */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <h1 className="text-2xl font-display font-bold text-gray-800 text-center leading-snug">
                Let Tailr guide you —<br />
                <span className="text-[#9B2335]">what do you need today?</span>
              </h1>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isSelected = selectedCategory === category.id;
                  return (
                    <button 
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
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
                      <span className="text-sm font-display font-semibold text-gray-700">{category.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 2: Subcategory Selection */}
          {step === 2 && selectedCategory && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                  {selectedCategoryData && <selectedCategoryData.icon className="h-4 w-4 text-[#9B2335]" />}
                  <span className="text-sm font-medium text-[#9B2335]">{selectedCategoryData?.label}</span>
                </div>
                <h1 className="text-2xl font-display font-bold text-gray-800 leading-snug">
                  What are you <span className="text-[#9B2335]">in the mood for?</span>
                </h1>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {subcategories[selectedCategory]?.map((sub) => {
                  const isSelected = selectedSubcategories.includes(sub.label);
                  return (
                    <button 
                      key={sub.label}
                      onClick={() => {
                        setSelectedSubcategories(prev => {
                          // For Museums/Galleries, make them mutually exclusive
                          if (sub.label === 'Museums') {
                            if (prev.includes('Museums')) {
                              setSelectedMuseumType(null);
                              return prev.filter(s => s !== 'Museums');
                            } else {
                              setSelectedGalleryType(null);
                              return prev.filter(s => s !== 'Galleries').concat('Museums');
                            }
                          }
                          if (sub.label === 'Galleries') {
                            if (prev.includes('Galleries')) {
                              setSelectedGalleryType(null);
                              return prev.filter(s => s !== 'Galleries');
                            } else {
                              setSelectedMuseumType(null);
                              return prev.filter(s => s !== 'Museums').concat('Galleries');
                            }
                          }
                          // For other subcategories, toggle normally
                          return prev.includes(sub.label) 
                            ? prev.filter(s => s !== sub.label)
                            : [...prev, sub.label];
                        });
                      }}
                      className={`aspect-square flex flex-col items-center justify-center rounded-2xl transition-all duration-200 ${
                        isSelected 
                          ? 'bg-[#9B2335] text-white shadow-lg' 
                          : 'bg-white text-gray-600 border border-gray-100 hover:border-gray-200'
                      }`}
                      data-testid={`subcategory-${sub.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <span className={`text-xl mb-1 ${isSelected ? 'text-white' : 'text-gray-400'}`}>{sub.symbol}</span>
                      <span className="text-xs font-display font-semibold leading-tight">{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 3: Museum Type Selection */}
          {step === 3 && hasMuseumSelected && (
            <motion.div
              key="step3-museum"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                  <Landmark className="h-4 w-4 text-[#9B2335]" />
                  <span className="text-sm font-medium text-[#9B2335]">Museums</span>
                </div>
                <h1 className="text-2xl font-display font-bold text-gray-800 leading-snug">
                  What kind of museum<br />
                  <span className="text-[#9B2335]">are you looking for?</span>
                </h1>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {museumTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selectedMuseumType === type.id;
                  return (
                    <button 
                      key={type.id}
                      onClick={() => {
                        setSelectedMuseumType(type.id);
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                        }
                        autoAdvanceTimerRef.current = setTimeout(() => {
                          setLocation(`/home?museumType=${type.id}`);
                        }, 300);
                      }}
                      className={`p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md ${
                        isSelected 
                          ? 'ring-2 ring-[#9B2335] shadow-md' 
                          : 'border border-gray-100'
                      }`}
                      data-testid={`museum-type-${type.id}`}
                    >
                      <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        isSelected ? 'bg-[#9B2335]' : 'bg-gray-50'
                      }`}>
                        <Icon className={`h-5 w-5 ${isSelected ? 'text-white' : 'text-[#9B2335]'}`} />
                      </div>
                      <span className="text-xs font-display font-semibold text-gray-700 leading-tight">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 3: Gallery Type Selection */}
          {step === 3 && hasGallerySelected && (
            <motion.div
              key="step3-gallery"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9B2335]/10 rounded-full mb-3">
                  <Frame className="h-4 w-4 text-[#9B2335]" />
                  <span className="text-sm font-medium text-[#9B2335]">Galleries</span>
                </div>
                <h1 className="text-2xl font-display font-bold text-gray-800 leading-snug">
                  What kind of gallery<br />
                  <span className="text-[#9B2335]">are you looking for?</span>
                </h1>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {galleryTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selectedGalleryType === type.id;
                  return (
                    <button 
                      key={type.id}
                      onClick={() => {
                        setSelectedGalleryType(type.id);
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                        }
                        autoAdvanceTimerRef.current = setTimeout(() => {
                          setLocation(`/home?galleryType=${type.id}`);
                        }, 300);
                      }}
                      className={`p-4 rounded-2xl bg-white text-center transition-all duration-200 shadow-sm hover:shadow-md ${
                        isSelected 
                          ? 'ring-2 ring-[#9B2335] shadow-md' 
                          : 'border border-gray-100'
                      }`}
                      data-testid={`gallery-type-${type.id}`}
                    >
                      <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        isSelected ? 'bg-[#9B2335]' : 'bg-gray-50'
                      }`}>
                        <Icon className={`h-5 w-5 ${isSelected ? 'text-white' : 'text-[#9B2335]'}`} />
                      </div>
                      <span className="text-xs font-display font-semibold text-gray-700 leading-tight">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 3: Micro Questions (only if NOT museum/gallery selected) */}
          {step === 3 && !hasArtsSelected && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <h1 className="text-2xl font-display font-bold text-gray-800 text-center leading-snug">
                Help us <span className="text-[#9B2335]">tailor</span> your experience
              </h1>
              
              {/* Atmosphere */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 text-center">What atmosphere do you prefer?</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {atmospheres.map((atm) => (
                    <button 
                      key={atm}
                      onClick={() => setSelectedAtmosphere(atm)}
                      className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedAtmosphere === atm 
                          ? 'bg-[#9B2335] text-white' 
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                      data-testid={`atmosphere-${atm.toLowerCase()}`}
                    >
                      {atm}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 text-center">What's your budget?</p>
                <div className="flex gap-2 justify-center">
                  {budgets.map((budget) => (
                    <button 
                      key={budget}
                      onClick={() => setSelectedBudget(budget)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedBudget === budget 
                          ? 'bg-[#9B2335] text-white' 
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                      data-testid={`budget-${budget.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {budget}
                    </button>
                  ))}
                </div>
              </div>

              {/* Group Size */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 text-center">Who are you going with?</p>
                <div className="flex gap-2 justify-center">
                  {groupSizes.map((size) => (
                    <button 
                      key={size}
                      onClick={() => setSelectedGroupSize(size)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedGroupSize === size 
                          ? 'bg-[#9B2335] text-white' 
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                      data-testid={`group-${size.toLowerCase()}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Permissions */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <div className="text-center">
                <h1 className="text-2xl font-display font-bold text-gray-800 leading-snug mb-2">
                  One last thing
                </h1>
                <p className="text-gray-500 text-sm">Enable these for the best experience</p>
              </div>
              
              <div className="space-y-3">
                {/* Location */}
                <button
                  onClick={() => setPermissions(p => ({ ...p, location: !p.location }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl bg-white border transition-all ${
                    permissions.location ? 'border-[#9B2335] shadow-md' : 'border-gray-100'
                  }`}
                  data-testid="permission-location"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    permissions.location ? 'bg-[#9B2335]' : 'bg-gray-50'
                  }`}>
                    <MapPin className={`h-6 w-6 ${permissions.location ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-800">Location Access</p>
                    <p className="text-xs text-gray-500">Find spots near you</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    permissions.location ? 'border-[#9B2335] bg-[#9B2335]' : 'border-gray-300'
                  }`}>
                    {permissions.location && <Check className="h-4 w-4 text-white" />}
                  </div>
                </button>

                {/* Notifications */}
                <button
                  onClick={() => setPermissions(p => ({ ...p, notifications: !p.notifications }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl bg-white border transition-all ${
                    permissions.notifications ? 'border-[#9B2335] shadow-md' : 'border-gray-100'
                  }`}
                  data-testid="permission-notifications"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    permissions.notifications ? 'bg-[#9B2335]' : 'bg-gray-50'
                  }`}>
                    <Bell className={`h-6 w-6 ${permissions.notifications ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-800">Notifications</p>
                    <p className="text-xs text-gray-500">Get updates on trending spots</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    permissions.notifications ? 'border-[#9B2335] bg-[#9B2335]' : 'border-gray-300'
                  }`}>
                    {permissions.notifications && <Check className="h-4 w-4 text-white" />}
                  </div>
                </button>

                {/* Personalization */}
                <button
                  onClick={() => setPermissions(p => ({ ...p, personalize: !p.personalize }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl bg-white border transition-all ${
                    permissions.personalize ? 'border-[#9B2335] shadow-md' : 'border-gray-100'
                  }`}
                  data-testid="permission-personalize"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    permissions.personalize ? 'bg-[#9B2335]' : 'bg-gray-50'
                  }`}>
                    <Wand2 className={`h-6 w-6 ${permissions.personalize ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-800">Personalization</p>
                    <p className="text-xs text-gray-500">Let Tailr learn your taste</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    permissions.personalize ? 'border-[#9B2335] bg-[#9B2335]' : 'border-gray-300'
                  }`}>
                    {permissions.personalize && <Check className="h-4 w-4 text-white" />}
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step > 0 && (
              <button 
                onClick={handleBack}
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                data-testid="button-back"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
            )}
            <div className="flex gap-1.5">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-6 bg-[#9B2335]' : i < step ? 'w-1.5 bg-[#9B2335]/50' : 'w-1.5 bg-black/20'
                  }`} 
                />
              ))}
            </div>
          </div>
          
          <Button 
            onClick={handleNext}
            disabled={!canProceed()}
            className={`rounded-full h-14 px-6 flex items-center gap-2 transition-all ${
              canProceed() 
                ? 'bg-black text-white hover:bg-gray-800' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            data-testid="button-next"
          >
            <span className="font-medium">{step === totalSteps - 1 ? "Let's Go" : 'Next'}</span>
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
