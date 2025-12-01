import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Navigation, Calendar, Check, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Place } from "@/lib/api";
import { TailrIcon } from "@/components/ui/TailrLogo";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  suggestions?: Place[];
  selectedPlace?: Place;
  actionButtons?: ('book' | 'directions')[];
  bookingStatus?: 'pending' | 'searching' | 'confirmed';
  isTyping?: boolean;
}

// NYC Neighborhood coordinates for filtering
const NYC_NEIGHBORHOODS: Record<string, { lat: number; lng: number; radius: number }> = {
  'east village': { lat: 40.7265, lng: -73.9855, radius: 0.8 },
  'west village': { lat: 40.7358, lng: -74.0036, radius: 0.8 },
  'soho': { lat: 40.7233, lng: -73.9987, radius: 0.6 },
  'noho': { lat: 40.7270, lng: -73.9920, radius: 0.5 },
  'tribeca': { lat: 40.7163, lng: -74.0086, radius: 0.7 },
  'lower east side': { lat: 40.7150, lng: -73.9843, radius: 0.8 },
  'les': { lat: 40.7150, lng: -73.9843, radius: 0.8 },
  'chinatown': { lat: 40.7158, lng: -73.9970, radius: 0.5 },
  'williamsburg': { lat: 40.7081, lng: -73.9571, radius: 1.2 },
  'bushwick': { lat: 40.6944, lng: -73.9213, radius: 1.5 },
  'greenpoint': { lat: 40.7282, lng: -73.9492, radius: 1.0 },
  'dumbo': { lat: 40.7033, lng: -73.9892, radius: 0.5 },
  'brooklyn heights': { lat: 40.6960, lng: -73.9936, radius: 0.6 },
  'hells kitchen': { lat: 40.7638, lng: -73.9918, radius: 1.0 },
  "hell's kitchen": { lat: 40.7638, lng: -73.9918, radius: 1.0 },
  'midtown': { lat: 40.7549, lng: -73.9840, radius: 1.5 },
  'chelsea': { lat: 40.7465, lng: -74.0014, radius: 1.0 },
  'gramercy': { lat: 40.7368, lng: -73.9845, radius: 0.7 },
  'union square': { lat: 40.7359, lng: -73.9911, radius: 0.5 },
  'flatiron': { lat: 40.7411, lng: -73.9897, radius: 0.6 },
  'nolita': { lat: 40.7229, lng: -73.9954, radius: 0.4 },
  'little italy': { lat: 40.7191, lng: -73.9973, radius: 0.4 },
  'financial district': { lat: 40.7074, lng: -74.0113, radius: 1.0 },
  'fidi': { lat: 40.7074, lng: -74.0113, radius: 1.0 },
  'upper east side': { lat: 40.7736, lng: -73.9566, radius: 1.5 },
  'ues': { lat: 40.7736, lng: -73.9566, radius: 1.5 },
  'upper west side': { lat: 40.7870, lng: -73.9754, radius: 1.5 },
  'uws': { lat: 40.7870, lng: -73.9754, radius: 1.5 },
  'harlem': { lat: 40.8116, lng: -73.9465, radius: 2.0 },
};

// Type synonyms for better matching
const TYPE_SYNONYMS: Record<string, string[]> = {
  'vintage_shop': ['vintage', 'thrift', 'consignment', 'secondhand', 'second hand', 'resale', 'vintage shop', 'vintage store', 'thrift store', 'clothing', 'clothes', 'fashion', 'archive'],
  'restaurant': ['restaurant', 'food', 'eat', 'dinner', 'lunch', 'brunch', 'dining', 'eatery'],
  'bar': ['bar', 'drinks', 'cocktails', 'speakeasy', 'pub', 'lounge', 'nightlife', 'drinking'],
  'cafe': ['cafe', 'coffee', 'coffeeshop', 'coffee shop', 'espresso', 'latte', 'tea'],
  'gym': ['gym', 'fitness', 'workout', 'exercise', 'training', 'crossfit', 'yoga', 'pilates'],
};

// Calculate distance between two points in km
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Smart search function
function smartSearch(query: string, places: Place[]): Place[] {
  const lowerQuery = query.toLowerCase();
  
  // Detect neighborhood mentions
  let targetNeighborhood: { lat: number; lng: number; radius: number } | null = null;
  let detectedNeighborhoodName = '';
  for (const [name, coords] of Object.entries(NYC_NEIGHBORHOODS)) {
    if (lowerQuery.includes(name)) {
      targetNeighborhood = coords;
      detectedNeighborhoodName = name;
      break;
    }
  }
  
  // Detect type mentions
  let matchedTypes: string[] = [];
  for (const [type, synonyms] of Object.entries(TYPE_SYNONYMS)) {
    if (synonyms.some(syn => lowerQuery.includes(syn))) {
      matchedTypes.push(type);
    }
  }
  
  // Filter places
  let results = places.filter(place => {
    // Type matching
    const typeMatch = matchedTypes.length === 0 || matchedTypes.includes(place.type);
    
    // Tag matching (safely handle missing tags)
    const tagMatch = (place.tags || []).some(t => lowerQuery.includes(t.toLowerCase()));
    
    // Description matching (safely handle null/undefined)
    const descMatch = (place.description || '').toLowerCase().split(' ').some(word => 
      word.length > 3 && lowerQuery.includes(word)
    );
    
    // Name matching
    const nameMatch = place.name.toLowerCase().split(' ').some(word => 
      word.length > 2 && lowerQuery.includes(word)
    );
    
    // At least one content match
    const hasContentMatch = typeMatch && (matchedTypes.length > 0 || tagMatch || descMatch || nameMatch);
    
    // Neighborhood filtering
    if (targetNeighborhood) {
      const distance = getDistanceKm(
        place.latitude, 
        place.longitude, 
        targetNeighborhood.lat, 
        targetNeighborhood.lng
      );
      return hasContentMatch && distance <= targetNeighborhood.radius;
    }
    
    return hasContentMatch;
  });
  
  // Sort by rating
  results.sort((a, b) => b.rating - a.rating);
  
  return results.slice(0, 5);
}

interface ChatInterfaceProps {
  onPlaceSelect: (place: Place) => void;
  places: Place[];
}

export default function ChatInterface({ onPlaceSelect, places }: ChatInterfaceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      text: "Hey! I'm TailrBot. What are you looking for tonight? A hidden bar? A quiet cafe?",
      sender: 'bot'
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user'
    };

    setMessages(prev => [...prev, userMsg]);
    const query = inputValue;
    setInputValue("");

    // Use smart search
    const matches = smartSearch(query, places);
    const lowerQuery = query.toLowerCase();
    
    // Detect what was searched for better response
    const mentionedNeighborhood = Object.keys(NYC_NEIGHBORHOODS).find(n => lowerQuery.includes(n));
    const mentionedType = Object.entries(TYPE_SYNONYMS).find(([_, synonyms]) => 
      synonyms.some(syn => lowerQuery.includes(syn))
    )?.[0];

    setTimeout(() => {
      let botResponseText = "";
      
      if (matches.length > 0) {
        if (mentionedNeighborhood && mentionedType) {
          const typeLabel = mentionedType.replace('_', ' ');
          botResponseText = `Found ${matches.length} ${typeLabel}${matches.length > 1 ? 's' : ''} in ${mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}! Tap one to see details.`;
        } else if (mentionedType) {
          const typeLabel = mentionedType.replace('_', ' ');
          botResponseText = `Here are some great ${typeLabel}s I found. Tap one to explore!`;
        } else if (mentionedNeighborhood) {
          botResponseText = `Found ${matches.length} spot${matches.length > 1 ? 's' : ''} in ${mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}. Check these out!`;
        } else {
          botResponseText = "I found a few spots that match your vibe. Tap one to see options!";
        }
      } else {
        if (mentionedNeighborhood) {
          botResponseText = `I couldn't find anything matching that in ${mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}, but here are some top picks nearby!`;
        } else {
          botResponseText = "I didn't find an exact match, but here are some top picks you might like!";
        }
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponseText,
        sender: 'bot',
        suggestions: matches.length > 0 ? matches : places.slice(0, 3)
      };
      setMessages(prev => [...prev, botMsg]);
    }, 800);
  };

  const handlePlaceSelection = (place: Place) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: `I'm interested in ${place.name}`,
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    onPlaceSelect(place);

    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `Great choice! ${place.name} is ${place.rating}★ rated and known for its ${place.tags.slice(0, 2).join(' & ')} vibe. What would you like to do?`,
        sender: 'bot',
        selectedPlace: place,
        actionButtons: ['book', 'directions']
      };
      setMessages(prev => [...prev, botMsg]);
    }, 800);
  };

  const handleDirections = (place: Place) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Take me there!",
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}&travelmode=walking`;
    
    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `Opening Google Maps to navigate you to ${place.name}. Enjoy your visit!`,
        sender: 'bot'
      };
      setMessages(prev => [...prev, botMsg]);
      window.open(mapsUrl, '_blank');
    }, 500);
  };

  const handleBooking = (place: Place) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Book a table for me",
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      const searchingMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "",
        sender: 'bot',
        isTyping: true,
        bookingStatus: 'searching'
      };
      setMessages(prev => [...prev, searchingMsg]);
    }, 500);

    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.bookingStatus === 'searching' 
          ? { ...msg, text: `Searching for availability at ${place.name}...`, isTyping: false }
          : msg
      ));
    }, 1500);

    setTimeout(() => {
      const systemMsg: Message = {
        id: (Date.now() + 2).toString(),
        text: `Found reservation system: ${place.type === 'restaurant' ? 'OpenTable' : place.type === 'bar' ? 'Resy' : 'Direct booking'}. Connecting...`,
        sender: 'bot'
      };
      setMessages(prev => [...prev, systemMsg]);
    }, 3000);

    setTimeout(() => {
      const confirmMsg: Message = {
        id: (Date.now() + 3).toString(),
        text: `Reservation confirmed!\n\n${place.name}\nToday at 7:30 PM\n2 guests\n\nI've sent a confirmation to your phone. Would you like directions?`,
        sender: 'bot',
        selectedPlace: place,
        actionButtons: ['directions'],
        bookingStatus: 'confirmed'
      };
      setMessages(prev => [...prev, confirmMsg]);
    }, 5000);
  };

  return (
    <>
      {/* Chat Toggle Button - Minimal glass style */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsOpen(true)}
            className="absolute bottom-[88px] right-4 z-[500] h-10 px-4 rounded-xl bg-white/90 backdrop-blur-md shadow-sm border border-black/5 flex items-center gap-2 hover:bg-white transition-all"
            data-testid="button-chat-toggle"
          >
            <MessageCircle className="h-4 w-4 text-[#9B2335]" />
            <span className="text-gray-700 font-medium text-sm">TailrBot</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="absolute bottom-[88px] right-4 left-4 md:left-auto md:w-[340px] h-[440px] bg-white/95 backdrop-blur-lg border border-black/5 rounded-2xl shadow-lg z-[500] flex flex-col overflow-hidden"
          >
            {/* Header - Clean minimal */}
            <div className="p-4 border-b border-gray-100/80 flex items-center justify-between bg-white/80">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#9B2335] rounded-xl flex items-center justify-center">
                  <TailrIcon size={16} className="text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 text-sm">TailrBot</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="text-gray-400 text-[10px]">Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X className="h-3.5 w-3.5 text-gray-500" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar bg-gray-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {msg.isTyping ? (
                    <div className="flex items-center gap-2 bg-white p-3 rounded-2xl rounded-bl-sm shadow-sm">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-[#9B2335] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-[#9B2335] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-[#9B2335] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`max-w-[85%] p-3 text-sm whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-[#9B2335] text-white rounded-2xl rounded-br-sm shadow-sm'
                          : 'bg-white text-gray-800 rounded-2xl rounded-bl-sm shadow-sm'
                      }`}
                    >
                      {msg.bookingStatus === 'confirmed' && (
                        <div className="flex items-center gap-2 mb-2 text-green-600 bg-green-50 -mx-1 -mt-1 px-2 py-1.5 rounded-lg">
                          <Check className="h-4 w-4" />
                          <span className="font-medium text-xs">Booking Confirmed</span>
                        </div>
                      )}
                      {msg.text}
                    </div>
                  )}
                  
                  {msg.actionButtons && msg.selectedPlace && (
                    <div className="mt-2 flex gap-2">
                      {msg.actionButtons.includes('book') && (
                        <Button
                          size="sm"
                          className="bg-[#9B2335] hover:bg-[#9B2335]/90 text-white rounded-full text-xs h-8"
                          onClick={() => handleBooking(msg.selectedPlace!)}
                          data-testid="button-book"
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Book
                        </Button>
                      )}
                      {msg.actionButtons.includes('directions') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full border-gray-300 text-xs h-8"
                          onClick={() => handleDirections(msg.selectedPlace!)}
                          data-testid="button-directions"
                        >
                          <Navigation className="h-3 w-3 mr-1" />
                          Directions
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {msg.suggestions && (
                    <div className="mt-3 flex gap-2 overflow-x-auto w-full pb-2 hide-scrollbar">
                      {msg.suggestions.map(place => (
                        <motion.button
                          key={place.id}
                          className="flex-shrink-0 w-40 bg-white border border-gray-100 rounded-xl overflow-hidden hover:border-[#9B2335]/30 transition-colors shadow-sm text-left"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handlePlaceSelection(place)}
                          data-testid={`suggestion-${place.id}`}
                        >
                          <div className="h-20 w-full relative">
                            <img src={place.image} className="w-full h-full object-cover" alt={place.name} />
                            <div className="absolute top-1.5 right-1.5 bg-white/95 text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-sm">
                              {place.rating}★
                            </div>
                          </div>
                          <div className="p-2">
                            <h4 className="text-gray-900 font-medium text-xs truncate">{place.name}</h4>
                            <p className="text-gray-500 text-[10px] truncate">{place.type} • {place.price}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-100">
              <div className="relative flex items-center gap-2">
                <Input 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for recommendations..."
                  className="bg-gray-100 border-0 text-gray-800 focus-visible:ring-[#9B2335]/30 pr-10 rounded-full h-10 text-sm"
                  data-testid="input-chat"
                />
                <Button 
                  size="icon" 
                  className="absolute right-1 rounded-full bg-[#9B2335] hover:bg-[#9B2335]/90 h-8 w-8"
                  onClick={handleSend}
                  data-testid="button-send"
                >
                  <Send className="h-4 w-4 text-white" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
