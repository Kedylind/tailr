import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Camera, MapPin, X, Check, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/lib/userContext";
import { usePlaces, useCreatePost, CITIES, type Place } from "@/lib/api";

const VIBE_OPTIONS = ['cozy', 'lively', 'romantic', 'trendy', 'chill', 'upscale', 'hidden gem', 'date night', 'late night', 'brunch'];

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600',
  'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=600',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600'
];

export default function CheckIn() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const [step, setStep] = useState<'venue' | 'photo' | 'details'>('venue');
  const [selectedCity, setSelectedCity] = useState(CITIES[0].id);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  
  const { data: places = [] } = usePlaces(selectedCity);
  const createPost = useCreatePost();

  const filteredPlaces = places.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleVibe = (vibe: string) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    );
  };

  const handlePublish = () => {
    if (!currentUser || !selectedImage) return;
    
    createPost.mutate({
      userId: currentUser.id,
      placeId: selectedPlace?.id,
      image: selectedImage,
      caption: caption || undefined,
      vibeTags: selectedVibes.length > 0 ? selectedVibes : undefined
    }, {
      onSuccess: () => {
        navigate('/feed');
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button 
            onClick={() => step === 'venue' ? navigate('/home') : setStep(step === 'details' ? 'photo' : 'venue')} 
            className="p-2 -ml-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#9B2335] italic">
            {step === 'venue' ? 'Select Venue' : step === 'photo' ? 'Add Photo' : 'Add Details'}
          </h1>
          <div className="w-9" />
        </div>
        
        {/* Progress */}
        <div className="flex gap-1 px-4 pb-3">
          <div className={`h-1 flex-1 rounded-full ${step === 'venue' || step === 'photo' || step === 'details' ? 'bg-[#9B2335]' : 'bg-gray-200'}`} />
          <div className={`h-1 flex-1 rounded-full ${step === 'photo' || step === 'details' ? 'bg-[#9B2335]' : 'bg-gray-200'}`} />
          <div className={`h-1 flex-1 rounded-full ${step === 'details' ? 'bg-[#9B2335]' : 'bg-gray-200'}`} />
        </div>
      </div>

      {/* Step 1: Venue Selection */}
      {step === 'venue' && (
        <div className="p-4">
          {/* City Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 hide-scrollbar">
            {CITIES.map(city => (
              <button
                key={city.id}
                onClick={() => setSelectedCity(city.id)}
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

          {/* Search */}
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search venues..."
            className="mb-4 bg-white"
            data-testid="input-search-venue"
          />

          {/* Venue List */}
          <div className="space-y-2">
            {filteredPlaces.map(place => (
              <motion.button
                key={place.id}
                onClick={() => {
                  setSelectedPlace(place);
                  setStep('photo');
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                  selectedPlace?.id === place.id 
                    ? 'border-[#9B2335] bg-[#9B2335]/5' 
                    : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
                whileTap={{ scale: 0.98 }}
                data-testid={`venue-${place.id}`}
              >
                <img 
                  src={place.image} 
                  alt={place.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">{place.name}</div>
                  <div className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {place.type} • {place.price}
                  </div>
                  <div className="flex gap-1 mt-1">
                    {place.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-[#9B2335] font-bold">{place.rating}★</div>
              </motion.button>
            ))}
          </div>

          {/* Skip Venue */}
          <button
            onClick={() => setStep('photo')}
            className="w-full mt-4 py-3 text-center text-gray-500 text-sm"
            data-testid="button-skip-venue"
          >
            Skip venue selection
          </button>
        </div>
      )}

      {/* Step 2: Photo Selection */}
      {step === 'photo' && (
        <div className="p-4">
          {selectedPlace && (
            <div className="flex items-center gap-3 p-3 bg-[#9B2335]/5 rounded-xl mb-4">
              <MapPin className="h-5 w-5 text-[#9B2335]" />
              <span className="font-medium text-[#9B2335]">{selectedPlace.name}</span>
              <button onClick={() => { setSelectedPlace(null); setStep('venue'); }} className="ml-auto">
                <X className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          )}

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Camera className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">Select a photo for your check-in</p>
          </div>

          {/* Sample Images Grid */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {SAMPLE_IMAGES.map((img, idx) => (
              <motion.button
                key={idx}
                onClick={() => setSelectedImage(img)}
                className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                  selectedImage === img ? 'border-[#9B2335]' : 'border-transparent'
                }`}
                whileTap={{ scale: 0.95 }}
                data-testid={`photo-${idx}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
                {selectedImage === img && (
                  <div className="absolute inset-0 bg-[#9B2335]/20 flex items-center justify-center">
                    <Check className="h-8 w-8 text-white" />
                  </div>
                )}
              </motion.button>
            ))}
          </div>

          <Button
            onClick={() => setStep('details')}
            disabled={!selectedImage}
            className="w-full bg-[#9B2335] hover:bg-[#9B2335]/90"
            data-testid="button-next"
          >
            Continue
          </Button>
        </div>
      )}

      {/* Step 3: Details */}
      {step === 'details' && (
        <div className="p-4">
          {/* Preview */}
          <div className="relative rounded-xl overflow-hidden mb-4">
            <img src={selectedImage} alt="" className="w-full aspect-square object-cover" />
            {selectedPlace && (
              <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-2">
                <MapPin className="h-4 w-4 text-white" />
                <span className="text-white text-sm font-medium">{selectedPlace.name}</span>
              </div>
            )}
          </div>

          {/* Caption */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">Caption</label>
            <Textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What's the vibe?"
              className="resize-none bg-white"
              rows={3}
              data-testid="input-caption"
            />
          </div>

          {/* Vibe Tags */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mb-2 block">Add Vibes</label>
            <div className="flex flex-wrap gap-2">
              {VIBE_OPTIONS.map(vibe => (
                <button
                  key={vibe}
                  onClick={() => toggleVibe(vibe)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedVibes.includes(vibe)
                      ? 'bg-[#9B2335] text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  data-testid={`vibe-${vibe}`}
                >
                  #{vibe}
                </button>
              ))}
            </div>
          </div>

          {/* Publish */}
          <Button
            onClick={handlePublish}
            disabled={createPost.isPending}
            className="w-full bg-[#9B2335] hover:bg-[#9B2335]/90"
            data-testid="button-publish"
          >
            {createPost.isPending ? 'Publishing...' : 'Publish Check-In'}
          </Button>
        </div>
      )}
    </div>
  );
}
