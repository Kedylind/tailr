import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { ChevronLeft, Gamepad2, Brain, Zap, Target, Gift, Trophy, Star, Clock, Play, X, Check, RotateCcw, MapIcon, PlusCircle, Heart, Flame, Bookmark, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlaces, useSavePlace, type Place } from "@/lib/api";
import { useCurrentUser } from "@/lib/userContext";
import { queryClient } from "@/lib/queryClient";
import SuggestPlaceModal from "@/components/SuggestPlaceModal";

async function savePoints(userId: string, points: number): Promise<boolean> {
  try {
    const response = await fetch(`/api/users/${userId}/points`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ points })
    });
    if (response.ok) {
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error saving points:', error);
    return false;
  }
}

type GameType = 'memory' | 'smash' | 'spin' | null;

interface GameCard {
  id: GameType;
  title: string;
  description: string;
  icon: any;
  color: string;
  bgGradient: string;
}

const games: GameCard[] = [
  {
    id: 'memory',
    title: 'Photo Match',
    description: 'Match venue photos with their names',
    icon: Brain,
    color: '#9B2335',
    bgGradient: 'from-rose-50 to-pink-100'
  },
  {
    id: 'smash',
    title: 'Smash or Pass',
    description: 'Swipe right to save, left to skip — discover NYC spots',
    icon: Flame,
    color: '#F59E0B',
    bgGradient: 'from-amber-50 to-orange-100'
  },
  {
    id: 'spin',
    title: 'Daily Spin',
    description: 'Spin the wheel for a mystery recommendation',
    icon: Gift,
    color: '#8B5CF6',
    bgGradient: 'from-violet-50 to-purple-100'
  }
];

function MemoryGame({ onBack }: { onBack: () => void }) {
  const { data: places } = usePlaces();
  const { currentUser } = useCurrentUser();
  const [cards, setCards] = useState<{ id: number; placeId: string; name: string; image: string; type: 'photo' | 'name'; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [matchedVenue, setMatchedVenue] = useState<{ name: string; image: string } | null>(null);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [pointsSaved, setPointsSaved] = useState(false);

  const startGame = () => {
    if (!places || places.length < 4) return;
    
    const shuffledPlaces = [...places].sort(() => Math.random() - 0.5).slice(0, 4);
    const gameCards = shuffledPlaces.flatMap((place, idx) => [
      { id: idx * 2, placeId: place.id, name: place.name, image: place.image, type: 'photo' as const, isFlipped: false, isMatched: false },
      { id: idx * 2 + 1, placeId: place.id, name: place.name, image: place.image, type: 'name' as const, isFlipped: false, isMatched: false }
    ]).sort(() => Math.random() - 0.5);
    
    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setGameStarted(true);
    setGameWon(false);
    setMatchedVenue(null);
    setEarnedPoints(0);
    setPointsSaved(false);
  };

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length >= 2) return;
    const clickedCard = cards.find(c => c.id === cardId);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    const newCards = cards.map(card => 
      card.id === cardId ? { ...card, isFlipped: true } : card
    );
    setCards(newCards);
    
    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      const firstCard = newCards.find(c => c.id === first);
      const secondCard = newCards.find(c => c.id === second);

      if (firstCard && secondCard && firstCard.placeId === secondCard.placeId && firstCard.type !== secondCard.type) {
        setMatchedVenue({ name: firstCard.name, image: firstCard.image });
        setTimeout(() => {
          const matchedCards = newCards.map(card =>
            card.placeId === firstCard?.placeId ? { ...card, isMatched: true } : card
          );
          setCards(matchedCards);
          setFlippedCards([]);
          
          if (matchedCards.every(c => c.isMatched)) {
            setTimeout(async () => {
              setMatchedVenue(null);
              setGameWon(true);
              const points = Math.max(10, 50 - (moves * 5));
              setEarnedPoints(points);
              if (currentUser?.id) {
                const saved = await savePoints(currentUser.id, points);
                setPointsSaved(saved);
              }
            }, 1000);
          } else {
            setTimeout(() => setMatchedVenue(null), 1500);
          }
        }, 500);
      } else {
        setTimeout(() => {
          setCards(newCards.map(card =>
            newFlipped.includes(card.id) ? { ...card, isFlipped: false } : card
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const matchedCount = cards.filter(c => c.isMatched).length / 2;
  const totalPairs = cards.length / 2;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-display font-bold text-gray-800">Photo Match</h1>
        <div className="w-10" />
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        {!gameStarted ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-4">
              <Brain className="h-10 w-10 text-[#9B2335]" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-3">Photo Match</h2>
            
            <div className="bg-gray-50 rounded-xl p-4 mb-6 max-w-sm">
              <h3 className="font-semibold text-gray-700 mb-2 text-sm">How to Play</h3>
              <div className="space-y-2 text-left text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <span className="text-[#9B2335] font-bold">1.</span>
                  <span>Tap cards to flip them over</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#9B2335] font-bold">2.</span>
                  <span>Match each venue photo with its name</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#9B2335] font-bold">3.</span>
                  <span>Find all 4 pairs to win!</span>
                </div>
              </div>
            </div>

            <Button 
              onClick={startGame}
              className="bg-[#9B2335] hover:bg-[#7a1c2a] text-white rounded-full px-8"
              data-testid="start-memory-game"
            >
              <Play className="h-4 w-4 mr-2" />
              Start Game
            </Button>
          </div>
        ) : gameWon ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-4">
              <Trophy className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">You Won!</h2>
            <p className="text-gray-500 mb-2">Matched all venues in {moves} moves</p>
            <div className="flex items-center gap-1 mb-3">
              {[...Array(Math.max(1, 4 - Math.floor(moves / 2)))].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            {earnedPoints > 0 && (
              <div className="flex items-center gap-2 mb-6 px-4 py-2 bg-amber-50 rounded-full">
                <Zap className="h-4 w-4 text-amber-500" />
                <span className="text-amber-700 font-semibold">+{earnedPoints} points {pointsSaved ? 'saved!' : 'earned!'}</span>
              </div>
            )}
            <Button 
              onClick={startGame}
              className="bg-[#9B2335] hover:bg-[#7a1c2a] text-white rounded-full px-8"
              data-testid="restart-memory-game"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Play Again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">Moves: {moves}</span>
                <span className="text-sm text-[#9B2335] font-medium">{matchedCount}/{totalPairs} matched</span>
              </div>
              <button 
                onClick={startGame}
                className="text-sm text-[#9B2335] flex items-center gap-1"
              >
                <RotateCcw className="h-4 w-4" />
                Restart
              </button>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {cards.map((card) => (
                <motion.button
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  className={`aspect-square rounded-xl overflow-hidden ${
                    card.isMatched ? 'ring-2 ring-green-400 ring-offset-2' : ''
                  }`}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`memory-card-${card.id}`}
                >
                  <motion.div
                    className="w-full h-full relative"
                    animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div 
                      className="absolute inset-0 bg-gradient-to-br from-[#9B2335] to-[#7a1c2a] flex items-center justify-center"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <span className="text-white text-xl font-bold">?</span>
                    </div>
                    <div 
                      className="absolute inset-0"
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    >
                      {card.type === 'photo' ? (
                        <img src={card.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#fdfbf7] flex items-center justify-center p-1">
                          <span className="text-[10px] font-medium text-gray-800 text-center leading-tight line-clamp-3">{card.name}</span>
                        </div>
                      )}
                      {card.isMatched && (
                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                          <Check className="h-5 w-5 text-green-600" />
                        </div>
                      )}
                    </div>
                  </motion.div>
                </motion.button>
              ))}
            </div>

            {/* Match celebration toast */}
            <AnimatePresence>
              {matchedVenue && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="fixed bottom-24 left-4 right-4 bg-white rounded-xl shadow-lg p-4 flex items-center gap-3 z-50"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={matchedVenue.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Match!</span>
                    </div>
                    <p className="text-sm text-gray-800 font-medium truncate">{matchedVenue.name}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}

function SmashOrPassGame({ onBack }: { onBack: () => void }) {
  const { data: places } = usePlaces();
  const { currentUser } = useCurrentUser();
  const savePlaceMutation = useSavePlace();

  const [deck, setDeck] = useState<Place[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [passedCount, setPassedCount] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [pointsSaved, setPointsSaved] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [flyDir, setFlyDir] = useState<'left' | 'right' | null>(null);

  const cardX = useMotionValue(0);
  const cardRotate = useTransform(cardX, [-220, 0, 220], [-18, 0, 18]);
  const saveLabelOpacity = useTransform(cardX, [20, 100], [0, 1]);
  const passLabelOpacity = useTransform(cardX, [-100, -20], [1, 0]);

  const currentPlace = deck[currentIdx];

  useEffect(() => {
    if (!currentPlace) return;
    setCurrentPhoto(currentPlace.image || null);
    fetch(`/api/places/${currentPlace.id}/photos`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.photos && data.photos.length > 0) {
          setCurrentPhoto(data.photos[0].url);
        }
      })
      .catch(() => {});
  }, [currentPlace?.id]);

  const startGame = () => {
    if (!places || places.length === 0) return;
    const shuffled = [...places].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setCurrentIdx(0);
    setSavedCount(0);
    setPassedCount(0);
    setGameOver(false);
    setGameStarted(true);
    setEarnedPoints(0);
    setPointsSaved(false);
    cardX.set(0);
  };

  const handleDecision = async (direction: 'save' | 'pass') => {
    if (isAnimating || !currentPlace) return;
    setIsAnimating(true);
    setFlyDir(direction === 'save' ? 'right' : 'left');

    const newSaved = direction === 'save' ? savedCount + 1 : savedCount;
    if (direction === 'save' && currentUser?.id) {
      setSavedCount(newSaved);
      savePlaceMutation.mutate({ userId: currentUser.id, placeId: currentPlace.id, place: currentPlace });
    } else {
      setPassedCount(p => p + 1);
    }

    await new Promise(r => setTimeout(r, 380));
    setFlyDir(null);

    const next = currentIdx + 1;
    if (next >= deck.length) {
      const pts = newSaved * 5;
      setEarnedPoints(pts);
      setGameOver(true);
      if (currentUser?.id && pts > 0) {
        const s = await savePoints(currentUser.id, pts);
        setPointsSaved(s);
      }
    } else {
      setCurrentIdx(next);
      cardX.set(0);
    }
    setIsAnimating(false);
  };

  const handleDragEnd = (_: any, info: { offset: { x: number } }) => {
    if (info.offset.x > 90) {
      handleDecision('save');
    } else if (info.offset.x < -90) {
      handleDecision('pass');
    } else {
      cardX.set(0);
    }
  };

  const remaining = deck.length - currentIdx;

  if (!gameStarted) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <button onClick={onBack} className="p-2 -ml-2" data-testid="smash-back">
            <ChevronLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-display font-bold text-gray-800">Smash or Pass</h1>
          <div className="w-10" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mb-5">
            <Flame className="h-10 w-10 text-orange-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-3">Smash or Pass</h2>
          <p className="text-gray-500 mb-8 max-w-xs leading-relaxed">
            Discover NYC spots one swipe at a time. Swipe right to save a place — swipe left to skip.
          </p>
          <div className="flex gap-8 mb-10">
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                <X className="h-7 w-7 text-red-500" />
              </div>
              <span className="text-xs text-gray-500 font-medium">Swipe left<br/>to skip</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <Heart className="h-7 w-7 text-green-500" />
              </div>
              <span className="text-xs text-gray-500 font-medium">Swipe right<br/>to save</span>
            </div>
          </div>
          <Button
            onClick={startGame}
            className="bg-[#9B2335] hover:bg-[#7a1c2a] text-white rounded-full px-10 py-3 text-base"
            data-testid="start-smash-game"
          >
            <Flame className="h-4 w-4 mr-2" />
            Let's Go
          </Button>
        </div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <button onClick={onBack} className="p-2 -ml-2">
            <ChevronLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-display font-bold text-gray-800">Smash or Pass</h1>
          <div className="w-10" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center mb-4">
            <Trophy className="h-10 w-10 text-amber-500" />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-2">All done!</h2>
          <p className="text-gray-500 mb-6">You swiped through {deck.length} spots</p>
          <div className="flex gap-6 mb-6">
            <div className="flex flex-col items-center bg-green-50 rounded-2xl px-6 py-4">
              <Heart className="h-6 w-6 text-green-500 mb-1" />
              <span className="text-2xl font-bold text-gray-800">{savedCount}</span>
              <span className="text-xs text-gray-500 mt-0.5">Saved</span>
            </div>
            <div className="flex flex-col items-center bg-red-50 rounded-2xl px-6 py-4">
              <X className="h-6 w-6 text-red-400 mb-1" />
              <span className="text-2xl font-bold text-gray-800">{passedCount}</span>
              <span className="text-xs text-gray-500 mt-0.5">Skipped</span>
            </div>
          </div>
          {earnedPoints > 0 && (
            <div className="flex items-center gap-2 mb-6 px-4 py-2 bg-amber-50 rounded-full">
              <Zap className="h-4 w-4 text-amber-500" />
              <span className="text-amber-700 font-semibold">+{earnedPoints} points {pointsSaved ? 'saved!' : 'earned!'}</span>
            </div>
          )}
          <Button
            onClick={startGame}
            className="bg-[#9B2335] hover:bg-[#7a1c2a] text-white rounded-full px-8"
            data-testid="restart-smash-game"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Play Again
          </Button>
        </div>
      </div>
    );
  }

  if (!currentPlace) return null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <button onClick={onBack} className="p-2 -ml-2" data-testid="smash-back-playing">
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-display font-bold text-gray-800">Smash or Pass</h1>
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <Heart className="h-3.5 w-3.5 text-green-500 fill-green-500" />
          <span className="font-semibold text-gray-700">{savedCount}</span>
          <span className="text-gray-300 mx-0.5">·</span>
          <span>{remaining} left</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPlace.id}
            style={{ x: cardX, rotate: cardRotate, height: '420px' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={handleDragEnd}
            animate={flyDir ? { x: flyDir === 'right' ? 480 : -480, opacity: 0, rotate: flyDir === 'right' ? 20 : -20 } : {}}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative w-full max-w-sm rounded-3xl overflow-hidden shadow-xl cursor-grab active:cursor-grabbing select-none"
            data-testid="smash-card"
          >
            {currentPhoto ? (
              <img
                src={currentPhoto}
                alt={currentPlace.name}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                draggable={false}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                <Flame className="h-16 w-16 text-gray-400" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

            <motion.div
              style={{ opacity: saveLabelOpacity }}
              className="absolute top-8 left-5 border-4 border-green-400 rounded-xl px-4 py-1.5 rotate-[-12deg]"
            >
              <span className="text-green-400 font-black text-2xl tracking-widest uppercase">Save</span>
            </motion.div>

            <motion.div
              style={{ opacity: passLabelOpacity }}
              className="absolute top-8 right-5 border-4 border-red-400 rounded-xl px-4 py-1.5 rotate-[12deg]"
            >
              <span className="text-red-400 font-black text-2xl tracking-widest uppercase">Skip</span>
            </motion.div>

            <div className="absolute bottom-0 left-0 right-0 p-5 pointer-events-none">
              <h2 className="text-white font-display font-bold text-2xl leading-tight mb-1">{currentPlace.name}</h2>
              <p className="text-white/70 text-sm mb-2">{currentPlace.neighborhood || currentPlace.city || 'New York'}</p>
              {currentPlace.tags && currentPlace.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {currentPlace.tags.slice(0, 3).map((tag: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 bg-white/20 text-white rounded-full backdrop-blur-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-6">
          <button
            onClick={() => handleDecision('pass')}
            disabled={isAnimating}
            className="w-16 h-16 rounded-full bg-white border-2 border-red-200 shadow-md flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            data-testid="smash-pass-btn"
          >
            <X className="h-7 w-7 text-red-400" />
          </button>

          <button
            onClick={() => handleDecision('save')}
            disabled={isAnimating}
            className="w-20 h-20 rounded-full bg-green-500 shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            data-testid="smash-save-btn"
          >
            <Heart className="h-9 w-9 text-white fill-white" />
          </button>

          <button
            onClick={() => handleDecision('pass')}
            disabled={isAnimating}
            className="w-16 h-16 rounded-full bg-white border-2 border-gray-200 shadow-md flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            data-testid="smash-skip-btn"
          >
            <RotateCcw className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center">Drag the card or tap the buttons</p>
      </div>
    </div>
  );
}

const MAX_DAILY_SPINS = 3;
const SPIN_STORAGE_KEY = 'tailr_daily_spin';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadSpinState(): number {
  try {
    const raw = localStorage.getItem(SPIN_STORAGE_KEY);
    if (!raw) return 0;
    const { date, count } = JSON.parse(raw);
    return date === getTodayKey() ? count : 0;
  } catch {
    return 0;
  }
}

function saveSpinState(count: number) {
  localStorage.setItem(SPIN_STORAGE_KEY, JSON.stringify({ date: getTodayKey(), count }));
}

function SpinWheel({ onBack }: { onBack: () => void }) {
  const { data: places } = usePlaces();
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<Place | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinsUsed, setSpinsUsed] = useState<number>(loadSpinState);

  const spinsLeft = MAX_DAILY_SPINS - spinsUsed;
  const isExhausted = spinsLeft <= 0;

  const spin = () => {
    if (isSpinning || !places || places.length === 0 || isExhausted) return;
    
    setIsSpinning(true);
    setResult(null);
    
    const spins = 5 + Math.random() * 3;
    const newRotation = rotation + spins * 360;
    setRotation(newRotation);
    
    setTimeout(() => {
      const randomPlace = places[Math.floor(Math.random() * places.length)];
      setResult(randomPlace);
      setIsSpinning(false);
      const newCount = spinsUsed + 1;
      setSpinsUsed(newCount);
      saveSpinState(newCount);
    }, 3000);
  };

  const wheelColors = ['#9B2335', '#F59E0B', '#8B5CF6', '#10B981', '#3B82F6', '#EC4899'];

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-display font-bold text-gray-800">Daily Spin</h1>
        <div className="w-10" />
      </div>

      <div className="flex-1 p-4 flex flex-col items-center justify-center">
        {result ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center w-full max-w-sm"
          >
            <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-4">
              <Gift className="h-8 w-8 text-violet-500" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Your Lucky Pick!</h2>
            
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-4">
              <img 
                src={result.image} 
                alt={result.name}
                className="w-full h-40 object-cover"
              />
              <div className="p-4">
                <h3 className="font-display font-bold text-lg text-gray-800">{result.name}</h3>
                <p className="text-sm text-gray-500">{result.city}</p>
                {result.tags && result.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {result.tags.slice(0, 3).map((tag: string, i: number) => (
                      <span key={i} className="text-xs px-2 py-0.5 bg-violet-50 text-violet-600 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 10% Discount Banner */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mb-5 rounded-2xl overflow-hidden border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50"
              data-testid="discount-banner"
            >
              <div className="flex items-center gap-3 p-4">
                <div className="w-11 h-11 rounded-xl bg-amber-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-white font-black text-sm leading-none">10%</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-amber-900">Today's Discount Unlocked!</p>
                  <p className="text-xs text-amber-700 mt-0.5">Show this screen at <span className="font-semibold">{result.name}</span> for 10% off today.</p>
                </div>
              </div>
            </motion.div>

            {spinsLeft > 0 ? (
              <Button 
                onClick={() => setResult(null)}
                variant="outline"
                className="rounded-full px-8"
                data-testid="spin-again"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Spin Again ({spinsLeft} left)
              </Button>
            ) : (
              <p className="text-xs text-gray-400" data-testid="no-spins-left">No spins left for today. Come back tomorrow!</p>
            )}
          </motion.div>
        ) : (
          <>
            <div className="relative mb-8">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
                <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-gray-800" />
              </div>
              
              <motion.div
                className="w-64 h-64 rounded-full relative shadow-xl"
                animate={{ rotate: rotation }}
                transition={{ duration: 3, ease: "easeOut" }}
                style={{
                  background: `conic-gradient(${wheelColors.map((c, i) => `${c} ${i * 60}deg ${(i + 1) * 60}deg`).join(', ')})`
                }}
              >
                {wheelColors.map((_, i) => (
                  <div
                    key={i}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transform: `rotate(${i * 60 + 30}deg)` }}
                  >
                    <Star className="h-6 w-6 text-white/80" style={{ transform: 'translateY(-80px)' }} />
                  </div>
                ))}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white shadow-md flex items-center justify-center">
                    <Gift className="h-8 w-8 text-violet-500" />
                  </div>
                </div>
              </motion.div>
            </div>

            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Spin for a Surprise!</h2>
            <p className="text-gray-500 mb-3 text-center max-w-xs">Discover your next adventure with a spin of the wheel</p>

            {/* Daily spin counter */}
            <div className="flex items-center gap-1.5 mb-6" data-testid="spin-counter">
              {Array.from({ length: MAX_DAILY_SPINS }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i < spinsUsed ? 'bg-gray-300' : 'bg-violet-400'}`}
                />
              ))}
              <span className="text-xs text-gray-500 ml-1">
                {isExhausted ? 'No spins left today' : `${spinsLeft} spin${spinsLeft !== 1 ? 's' : ''} left today`}
              </span>
            </div>
            
            <Button 
              onClick={spin}
              disabled={isSpinning || isExhausted}
              className="bg-violet-500 hover:bg-violet-600 text-white rounded-full px-8 disabled:opacity-50"
              data-testid="spin-wheel-button"
            >
              {isSpinning ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Gift className="h-4 w-4 mr-2" />
                  </motion.div>
                  Spinning...
                </>
              ) : isExhausted ? (
                <>
                  <Clock className="h-4 w-4 mr-2" />
                  Come Back Tomorrow
                </>
              ) : (
                <>
                  <Gift className="h-4 w-4 mr-2" />
                  Spin the Wheel
                </>
              )}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Games() {
  const [, navigate] = useLocation();
  const [activeGame, setActiveGame] = useState<GameType>(null);
  const [showSuggestModal, setShowSuggestModal] = useState(false);

  if (activeGame === 'memory') {
    return (
      <div className="h-[100dvh] bg-[#fdfbf7] flex flex-col">
        <MemoryGame onBack={() => setActiveGame(null)} />
      </div>
    );
  }

  if (activeGame === 'smash') {
    return (
      <div className="h-[100dvh] bg-[#fdfbf7] flex flex-col">
        <SmashOrPassGame onBack={() => setActiveGame(null)} />
      </div>
    );
  }

  if (activeGame === 'spin') {
    return (
      <div className="h-[100dvh] bg-[#fdfbf7] flex flex-col">
        <SpinWheel onBack={() => setActiveGame(null)} />
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-[#fdfbf7] flex flex-col relative">
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <button onClick={() => navigate('/home')} className="p-2 -ml-2">
          <ChevronLeft className="h-6 w-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-display font-bold text-gray-800">Games</h1>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <span className="text-sm font-semibold text-gray-600">0 pts</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-28">
        <div className="mb-6">
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-1">Play & Discover</h2>
          <p className="text-sm text-gray-500">Have fun while exploring NYC's best spots</p>
        </div>

        <div className="space-y-4">
          {games.map((game) => {
            const Icon = game.icon;
            return (
              <motion.button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className={`w-full p-5 rounded-2xl bg-gradient-to-br ${game.bgGradient} text-left transition-all shadow-sm hover:shadow-md`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-testid={`game-card-${game.id}`}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${game.color}15` }}
                  >
                    <Icon className="h-7 w-7" style={{ color: game.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-lg text-gray-800">{game.title}</h3>
                    <p className="text-sm text-gray-600 mt-0.5">{game.description}</p>
                  </div>
                  <div className="self-center">
                    <Play className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-8 p-4 rounded-2xl bg-white border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
              <Trophy className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Coming Soon</h3>
              <p className="text-xs text-gray-500">More games & leaderboards</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Treasure Hunt</span>
            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Neighborhood Race</span>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-4 left-4 right-4 h-[72px] bg-white/70 backdrop-blur-xl z-50 shadow-[0_4px_20px_rgba(0,0,0,0.1)] rounded-[28px] border border-white/50">
        <div className="absolute inset-0 flex items-center justify-around px-4">
          <button
            onClick={() => navigate('/home')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-explore"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <MapIcon className="h-5 w-5 text-gray-400 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-400">Explore</span>
          </button>

          <button
            onClick={() => navigate('/my-places')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-my-places"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <Bookmark className="h-5 w-5 text-gray-400 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-400">My Places</span>
          </button>

          <button
            onClick={() => setShowSuggestModal(true)}
            className="flex flex-col items-center justify-center -mt-8"
            data-testid="nav-suggest"
          >
            <div className="w-14 h-14 bg-[#9B2335] rounded-full flex items-center justify-center shadow-lg shadow-[#9B2335]/30">
              <PlusCircle className="h-7 w-7 text-white stroke-[1.5px]" />
            </div>
          </button>

          <button
            onClick={() => navigate('/feed')}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-feed"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center">
              <Heart className="h-5 w-5 text-gray-400 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-400">Feed</span>
          </button>

          <button
            onClick={() => {}}
            className="flex flex-col items-center gap-1.5 min-w-[60px]"
            data-testid="nav-games"
          >
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <Gamepad2 className="h-5 w-5 text-gray-600 stroke-[1.5px]" />
            </div>
            <span className="text-[11px] font-medium text-gray-600">Games</span>
          </button>
        </div>
      </div>

      <SuggestPlaceModal isOpen={showSuggestModal} onClose={() => setShowSuggestModal(false)} />
    </div>
  );
}
