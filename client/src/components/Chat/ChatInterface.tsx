import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Navigation, Calendar, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Place } from "@/lib/api";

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
      text: "Hey! I'm TAILR. What are you looking for tonight? A hidden bar? A quiet cafe?",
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
    setInputValue("");

    // Simple keyword matching
    const lowerInput = inputValue.toLowerCase();
    const matches = places.filter(p => 
      p.tags.some(t => lowerInput.includes(t.toLowerCase())) ||
      p.type.includes(lowerInput) ||
      p.description.toLowerCase().includes(lowerInput)
    );

    setTimeout(() => {
      let botResponseText = "I found a few spots that match your vibe. Tap one to see options!";
      if (matches.length === 0) {
        botResponseText = "I didn't find an exact match, but here are some top picks. Tap one to see options!";
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponseText,
        sender: 'bot',
        suggestions: matches.length > 0 ? matches : places.slice(0, 2)
      };
      setMessages(prev => [...prev, botMsg]);
    }, 1000);
  };

  const handlePlaceSelection = (place: Place) => {
    // Add user selection message
    const userMsg: Message = {
      id: Date.now().toString(),
      text: `I'm interested in ${place.name}`,
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    // Show the place on the map
    onPlaceSelect(place);

    // Bot response with action options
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
    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Take me there!",
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    // Open Google Maps with directions
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}&travelmode=walking`;
    
    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `Opening Google Maps to navigate you to ${place.name}. Enjoy your visit! 🗺️`,
        sender: 'bot'
      };
      setMessages(prev => [...prev, botMsg]);
      
      // Open maps in new tab
      window.open(mapsUrl, '_blank');
    }, 500);
  };

  const handleBooking = (place: Place) => {
    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "Book a table for me",
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);

    // Start booking flow with typing indicator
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

    // Simulate AI agent searching
    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.bookingStatus === 'searching' 
          ? { ...msg, text: `🔍 Searching for availability at ${place.name}...`, isTyping: false }
          : msg
      ));
    }, 1500);

    // Simulate finding reservation system
    setTimeout(() => {
      const systemMsg: Message = {
        id: (Date.now() + 2).toString(),
        text: `📡 Found reservation system: ${place.type === 'restaurant' ? 'OpenTable' : place.type === 'bar' ? 'Resy' : 'Direct booking'}. Connecting...`,
        sender: 'bot'
      };
      setMessages(prev => [...prev, systemMsg]);
    }, 3000);

    // Simulate booking confirmation
    setTimeout(() => {
      const confirmMsg: Message = {
        id: (Date.now() + 3).toString(),
        text: `✅ Reservation confirmed!\n\n📍 ${place.name}\n📅 Today at 7:30 PM\n👥 2 guests\n\nI've sent a confirmation to your phone. Would you like directions?`,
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
      {/* Chat Toggle Button (Floating) */}
      <motion.div 
        className="absolute bottom-24 right-4 z-[500]"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button 
          onClick={() => setIsOpen(!isOpen)}
          className="h-14 w-14 rounded-full bg-black hover:bg-black/90 shadow-lg border-2 border-white p-0"
          data-testid="button-chat-toggle"
        >
           {isOpen ? <X className="h-6 w-6 text-white" /> : <div className="h-8 w-8 bg-white rounded-full flex items-center justify-center text-black font-bold">AI</div>}
        </Button>
      </motion.div>

      {/* Chat Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-40 right-4 left-4 md:left-auto md:w-96 h-[500px] bg-white/90 backdrop-blur-xl border border-black/5 rounded-2xl shadow-2xl z-[500] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-black/5 flex items-center gap-3 bg-white/50">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-display font-medium text-[#000080] italic">TAILR AI</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {/* Typing Indicator */}
                  {msg.isTyping ? (
                    <div className="flex items-center gap-2 bg-gray-100 p-3 rounded-2xl rounded-tl-none">
                      <Loader2 className="h-4 w-4 animate-spin text-[#000080]" />
                      <span className="text-sm text-gray-500">TAILR is working...</span>
                    </div>
                  ) : (
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-black text-white rounded-tr-none'
                          : 'bg-gray-100 text-gray-800 rounded-tl-none'
                      }`}
                    >
                      {msg.bookingStatus === 'confirmed' && (
                        <div className="flex items-center gap-2 mb-2 text-green-600">
                          <Check className="h-4 w-4" />
                          <span className="font-medium">Booking Complete</span>
                        </div>
                      )}
                      {msg.text}
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  {msg.actionButtons && msg.selectedPlace && (
                    <div className="mt-3 flex gap-2">
                      {msg.actionButtons.includes('book') && (
                        <Button
                          size="sm"
                          className="bg-[#000080] hover:bg-[#000080]/90 text-white rounded-full"
                          onClick={() => handleBooking(msg.selectedPlace!)}
                          data-testid="button-book"
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Book a Table
                        </Button>
                      )}
                      {msg.actionButtons.includes('directions') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full border-gray-300"
                          onClick={() => handleDirections(msg.selectedPlace!)}
                          data-testid="button-directions"
                        >
                          <Navigation className="h-3 w-3 mr-1" />
                          Get Directions
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {/* Suggestions Carousel */}
                  {msg.suggestions && (
                    <div className="mt-3 flex gap-3 overflow-x-auto w-full pb-2 hide-scrollbar">
                      {msg.suggestions.map(place => (
                        <motion.div
                          key={place.id}
                          className="flex-shrink-0 w-48 bg-white border border-gray-100 rounded-xl overflow-hidden cursor-pointer hover:border-[#000080]/30 transition-colors shadow-sm"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handlePlaceSelection(place)}
                          data-testid={`suggestion-${place.id}`}
                        >
                          <div className="h-24 w-full relative">
                            <img src={place.image} className="w-full h-full object-cover" alt={place.name} />
                            <div className="absolute top-2 right-2 bg-white/90 text-black text-[10px] px-2 py-1 rounded-full backdrop-blur-md font-bold shadow-sm">
                              {place.rating} ★
                            </div>
                          </div>
                          <div className="p-2">
                            <h4 className="text-black font-medium text-sm truncate">{place.name}</h4>
                            <p className="text-gray-500 text-xs truncate">{place.type} • {place.price}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-black/5">
              <div className="relative flex items-center gap-2">
                <Input 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for a hidden gem..."
                  className="bg-gray-100 border-transparent text-black focus-visible:ring-black pr-10 rounded-full shadow-inner"
                  data-testid="input-chat"
                />
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="absolute right-1 rounded-full text-black hover:bg-black/5 h-8 w-8"
                  onClick={handleSend}
                  data-testid="button-send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
