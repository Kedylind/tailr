import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Navigation, Calendar, Check, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Place } from "@/lib/api";
import { TailrIcon } from "@/components/ui/TailrLogo";

interface PlaceWithReason extends Place {
  reason?: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  suggestions?: PlaceWithReason[];
  selectedPlace?: Place;
  actionButtons?: ('book' | 'directions')[];
  bookingStatus?: 'pending' | 'searching' | 'confirmed';
  isTyping?: boolean;
}

// Neighborhood names for detecting in queries (for response messages)
const NEIGHBORHOOD_NAMES = [
  'east village', 'west village', 'soho', 'noho', 'tribeca', 'lower east side', 'les',
  'chinatown', 'williamsburg', 'dumbo', 'hells kitchen', "hell's kitchen", 'chelsea',
  'greenpoint', 'bushwick', 'brooklyn heights', 'midtown', 'gramercy', 'union square',
  'flatiron', 'nolita', 'little italy', 'financial district', 'fidi', 'upper east side',
  'ues', 'upper west side', 'uws', 'harlem'
];

// Type synonyms for detecting what user is looking for (for response messages)
const TYPE_KEYWORDS: Record<string, string[]> = {
  'vintage_shop': ['vintage', 'thrift', 'consignment', 'secondhand', 'resale', 'clothing', 'clothes', 'fashion'],
  'restaurant': ['restaurant', 'food', 'eat', 'dinner', 'lunch', 'brunch', 'dining'],
  'bar': ['bar', 'drinks', 'cocktails', 'speakeasy', 'pub', 'lounge', 'nightlife'],
  'cafe': ['cafe', 'coffee', 'espresso', 'latte', 'tea'],
  'gym': ['gym', 'fitness', 'workout', 'exercise', 'yoga'],
  'museum': ['museum', 'art', 'exhibition', 'gallery', 'culture', 'cultural'],
};

// Search via API
async function searchPlaces(query: string): Promise<PlaceWithReason[]> {
  try {
    const response = await fetch(`/api/places/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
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
      text: "Hey! I'm your Personal Assistant. What are you looking for tonight? A hidden bar? A quiet cafe?",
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

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user'
    };

    setMessages(prev => [...prev, userMsg]);
    const query = inputValue;
    setInputValue("");

    // Show typing indicator
    const typingMsg: Message = {
      id: 'typing',
      text: '',
      sender: 'bot',
      isTyping: true
    };
    setMessages(prev => [...prev, typingMsg]);

    // Search via API (searches entire database)
    const matches = await searchPlaces(query);
    const lowerQuery = query.toLowerCase();
    
    // Detect what was searched for better response
    const mentionedNeighborhood = NEIGHBORHOOD_NAMES.find(n => lowerQuery.includes(n));
    const mentionedType = Object.entries(TYPE_KEYWORDS).find(([_, keywords]) => 
      keywords.some(kw => lowerQuery.includes(kw))
    )?.[0];

    // Remove typing indicator and add response
    setMessages(prev => prev.filter(m => m.id !== 'typing'));

    let botResponseText = "";
    
    if (matches.length > 0) {
      if (mentionedNeighborhood && mentionedType) {
        const typeLabel = mentionedType.replace('_', ' ');
        const neighborhoodLabel = mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        botResponseText = `Found ${matches.length} ${typeLabel}${matches.length > 1 ? 's' : ''} in ${neighborhoodLabel}! Tap one to see details.`;
      } else if (mentionedType) {
        const typeLabel = mentionedType.replace('_', ' ');
        botResponseText = `Here are some great ${typeLabel}s I found. Tap one to explore!`;
      } else if (mentionedNeighborhood) {
        const neighborhoodLabel = mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        botResponseText = `Found ${matches.length} spot${matches.length > 1 ? 's' : ''} in ${neighborhoodLabel}. Check these out!`;
      } else {
        botResponseText = "I found a few spots that match your vibe. Tap one to see options!";
      }
    } else {
      if (mentionedNeighborhood) {
        const neighborhoodLabel = mentionedNeighborhood.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        botResponseText = `I couldn't find anything matching that in ${neighborhoodLabel}. Try a different neighborhood or type of place!`;
      } else {
        botResponseText = "I didn't find an exact match. Try asking for something like 'vintage shops in East Village' or 'bars in SoHo'!";
      }
    }

    const botMsg: Message = {
      id: (Date.now() + 1).toString(),
      text: botResponseText,
      sender: 'bot',
      suggestions: matches.length > 0 ? matches : undefined
    };
    setMessages(prev => [...prev, botMsg]);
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
      // Determine action buttons based on place type
      // Museums and galleries don't need booking - you just visit
      const isBookable = !['museum', 'gallery'].includes(place.type);
      const actionButtons: ('book' | 'directions')[] = isBookable 
        ? ['book', 'directions'] 
        : ['directions'];
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `Great choice! ${place.name} is ${place.rating}★ rated and known for its ${place.tags.slice(0, 2).join(' & ')} vibe. What would you like to do?`,
        sender: 'bot',
        selectedPlace: place,
        actionButtons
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
            <span className="text-gray-700 font-medium text-sm">Personal Assistant</span>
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
                  <h3 className="font-medium text-gray-800 text-sm">Personal Assistant</h3>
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
                          className="flex-shrink-0 w-44 bg-white border border-gray-100 rounded-xl overflow-hidden hover:border-[#9B2335]/30 transition-colors shadow-sm text-left"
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
                            <p className="text-gray-500 text-[10px] truncate">{place.type.replace('_', ' ')} • {place.price}</p>
                            {place.reason && (
                              <p className="text-[#9B2335] text-[9px] mt-1 line-clamp-2 leading-tight">{place.reason}</p>
                            )}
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
