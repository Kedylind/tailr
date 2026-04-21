import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Navigation, Calendar, Check, Sparkles, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Place } from "@/lib/api";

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

const NEIGHBORHOOD_NAMES = [
  'east village', 'west village', 'soho', 'noho', 'tribeca', 'lower east side', 'les',
  'chinatown', 'williamsburg', 'dumbo', 'hells kitchen', "hell's kitchen", 'chelsea',
  'greenpoint', 'bushwick', 'brooklyn heights', 'midtown', 'gramercy', 'union square',
  'flatiron', 'nolita', 'little italy', 'financial district', 'fidi', 'upper east side',
  'ues', 'upper west side', 'uws', 'harlem', 'meatpacking', 'bowery', 'murray hill',
  'washington heights', 'upper east side', 'museum mile', 'times square', 'lincoln center'
];

const TYPE_INTENT_LABELS: { keywords: string[]; label: string }[] = [
  { keywords: ['coffee', 'cafe', 'espresso', 'latte', 'matcha', 'tea', 'study'], label: 'coffee & café spots' },
  { keywords: ['bar', 'bars', 'drinks', 'cocktail', 'cocktails', 'nightlife', 'night out', 'happy hour', 'beer', 'speakeasy'], label: 'bars' },
  { keywords: ['restaurant', 'food', 'eat', 'dinner', 'lunch', 'brunch', 'dining', 'hungry', 'meal', 'pizza', 'sushi', 'tacos', 'ramen', 'bagel', 'sandwich', 'deli'], label: 'restaurants' },
  { keywords: ['vintage', 'thrift', 'consignment', 'secondhand', 'resale'], label: 'vintage shops' },
  { keywords: ['shop', 'shopping', 'boutique', 'streetwear', 'clothing', 'fashion'], label: 'shops & boutiques' },
  { keywords: ['museum', 'art', 'gallery', 'exhibition', 'culture'], label: 'museums & galleries' },
  { keywords: ['gym', 'fitness', 'workout', 'yoga', 'pilates'], label: 'gyms & fitness' },
  { keywords: ['movie', 'cinema', 'theatre', 'theater', 'comedy', 'concert', 'live music'], label: 'arts & entertainment' },
  { keywords: ['market', 'park', 'outdoor', 'nature', 'waterfront'], label: 'outdoor spots' },
  { keywords: ['event', 'experience', 'tour', 'class', 'workshop', 'festival'], label: 'experiences' },
  { keywords: ['hidden', 'secret', 'local gem', 'off the beaten path'], label: 'hidden gems' },
  { keywords: ['bookstore', 'books', 'record', 'records', 'vinyl'], label: 'bookstores & record shops' },
];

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
      text: "What are you looking for today?",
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

    const typingMsg: Message = {
      id: 'typing',
      text: '',
      sender: 'bot',
      isTyping: true
    };
    setMessages(prev => [...prev, typingMsg]);

    const matches = await searchPlaces(query);
    const lowerQuery = query.toLowerCase();
    
    const mentionedNeighborhood = NEIGHBORHOOD_NAMES.find(n => lowerQuery.includes(n));
    const toTitleCase = (s: string) => s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const neighborhoodLabel = mentionedNeighborhood ? toTitleCase(mentionedNeighborhood) : null;

    const matchedIntent = TYPE_INTENT_LABELS.find(entry =>
      entry.keywords.some(kw => {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?<![a-z])${escaped}(?![a-z])`).test(lowerQuery);
      })
    );
    const intentLabel = matchedIntent?.label ?? null;

    setMessages(prev => prev.filter(m => m.id !== 'typing'));

    let botResponseText = "";

    if (matches.length > 0) {
      if (neighborhoodLabel && intentLabel) {
        botResponseText = `Here are my top ${intentLabel} in ${neighborhoodLabel}.`;
      } else if (intentLabel) {
        botResponseText = `Here are my top picks for ${intentLabel}.`;
      } else if (neighborhoodLabel) {
        botResponseText = `Here are some great spots in ${neighborhoodLabel}.`;
      } else {
        botResponseText = "Here are some spots I think you'll love.";
      }
    } else {
      if (neighborhoodLabel && intentLabel) {
        botResponseText = `I couldn't find any ${intentLabel} in ${neighborhoodLabel}. Try a nearby area?`;
      } else if (intentLabel) {
        botResponseText = `I couldn't find any ${intentLabel} matching that. Try adding a neighborhood.`;
      } else if (neighborhoodLabel) {
        botResponseText = `Nothing matched in ${neighborhoodLabel}. Try 'coffee in SoHo' or 'bars in East Village'.`;
      } else {
        botResponseText = "No matches yet — try something like 'cozy bars in Williamsburg' or 'vintage shops in SoHo'.";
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
      text: place.name,
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    onPlaceSelect(place);

    setTimeout(() => {
      const isBookable = !['museum', 'gallery'].includes(place.type);
      const actionButtons: ('book' | 'directions')[] = isBookable 
        ? ['book', 'directions'] 
        : ['directions'];
      
      const vibeText = place.tags.length > 0 ? place.tags.slice(0, 2).join(' · ') : 'Great vibes';
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `${place.rating}★ · ${vibeText}`,
        sender: 'bot',
        selectedPlace: place,
        actionButtons
      };
      setMessages(prev => [...prev, botMsg]);
    }, 600);
  };

  const handleDirections = (place: Place) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Get directions",
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
    window.open(url, '_blank');

    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "Opening Maps...",
        sender: 'bot'
      };
      setMessages(prev => [...prev, botMsg]);
    }, 400);
  };

  const handleBooking = (place: Place) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Book a table",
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
    }, 400);

    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.bookingStatus === 'searching' 
          ? { ...msg, text: `Checking availability...`, isTyping: false }
          : msg
      ));
    }, 1200);

    setTimeout(() => {
      const confirmMsg: Message = {
        id: (Date.now() + 3).toString(),
        text: `Confirmed for tonight\n7:30 PM · 2 guests`,
        sender: 'bot',
        selectedPlace: place,
        actionButtons: ['directions'],
        bookingStatus: 'confirmed'
      };
      setMessages(prev => [...prev, confirmMsg]);
    }, 2800);
  };

  return (
    <>
      {/* Floating Toggle Button - Clean pill style */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsOpen(true)}
            className="absolute bottom-[100px] left-4 z-[500] h-11 px-5 rounded-full bg-[#F5F3F0] border-2 border-[#9B2335] shadow-sm flex items-center gap-2.5 transition-all"
            data-testid="button-chat-toggle"
          >
            <MessageCircle className="h-4 w-4 text-[#9B2335]" />
            <span className="font-medium text-sm text-[#0d0d368a]">Ask TailrBot</span>
          </motion.button>
        )}
      </AnimatePresence>
      {/* Chat Panel - Clean Apple-style */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            className="absolute bottom-[88px] right-4 left-4 md:left-auto md:w-[360px] h-[480px] bg-white rounded-3xl shadow-2xl z-[500] flex flex-col overflow-hidden border border-gray-100"
          >
            {/* Header - Ultra minimal */}
            <div className="px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-[#9B2335] to-[#7a1c2a] rounded-2xl flex items-center justify-center shadow-sm">
                  <MessageCircle className="h-4 w-4 text-white" />
                </div>
                <span className="font-semibold text-gray-900 tracking-tight">TailrBot</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            </div>

            {/* Messages - Clean white background */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3 hide-scrollbar">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {msg.isTyping ? (
                    <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-100 rounded-2xl">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" />
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                    </div>
                  ) : (
                    <div
                      className={`max-w-[85%] px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-[#9B2335] text-white rounded-[20px] rounded-br-md'
                          : 'bg-gray-100 text-gray-900 rounded-[20px] rounded-bl-md'
                      }`}
                    >
                      {msg.bookingStatus === 'confirmed' && (
                        <div className="flex items-center gap-1.5 mb-1.5 text-green-600">
                          <Check className="h-3.5 w-3.5" />
                          <span className="font-medium text-xs">Confirmed</span>
                        </div>
                      )}
                      {msg.text}
                    </div>
                  )}
                  
                  {/* Action Buttons - Minimal pill style */}
                  {msg.actionButtons && msg.selectedPlace && (
                    <div className="mt-2 flex gap-2">
                      {msg.actionButtons.includes('book') && (
                        <button
                          onClick={() => handleBooking(msg.selectedPlace!)}
                          className="h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-full flex items-center gap-1.5 hover:bg-gray-800 transition-colors"
                          data-testid="button-book"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          Book
                        </button>
                      )}
                      {msg.actionButtons.includes('directions') && (
                        <button
                          onClick={() => handleDirections(msg.selectedPlace!)}
                          className="h-9 px-4 bg-gray-100 text-gray-700 text-sm font-medium rounded-full flex items-center gap-1.5 hover:bg-gray-200 transition-colors"
                          data-testid="button-directions"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Directions
                        </button>
                      )}
                    </div>
                  )}
                  
                  {/* Suggestion Cards - Clean card style */}
                  {msg.suggestions && (
                    <div className="mt-3 flex gap-2.5 overflow-x-auto w-full pb-1 hide-scrollbar">
                      {msg.suggestions.map(place => (
                        <motion.button
                          key={place.id}
                          className="flex-shrink-0 w-44 bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all text-left"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handlePlaceSelection(place)}
                          data-testid={`suggestion-${place.id}`}
                        >
                          <div className="h-24 w-full relative">
                            <img src={place.image} className="w-full h-full object-cover" alt={place.name} />
                            <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-[11px] px-2 py-0.5 rounded-full font-semibold text-gray-900">
                              {place.rating}★
                            </div>
                          </div>
                          <div className="p-3">
                            <h4 className="text-gray-900 font-semibold text-sm truncate">{place.name}</h4>
                            <p className="text-gray-500 text-xs mt-0.5">{place.type.replace(/_/g, ' ')} · {place.price}</p>
                            {place.reason && (
                              <p className="text-[10px] text-[#9B2335] mt-1.5 leading-tight line-clamp-2">{place.reason}</p>
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area - Floating style */}
            <div className="p-4 pt-2">
              <div className="relative flex items-center">
                <Input 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask anything..."
                  className="bg-gray-100 border-0 text-gray-900 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 pr-12 rounded-full h-12 text-[15px] pl-5"
                  data-testid="input-chat"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-1.5 w-9 h-9 rounded-full bg-[#9B2335] hover:bg-[#8a1f2f] flex items-center justify-center transition-colors"
                  data-testid="button-send"
                >
                  <Send className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
