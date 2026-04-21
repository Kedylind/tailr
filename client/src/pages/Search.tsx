import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search as SearchIcon, X, Users, MapPin, Star, ArrowUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearchUsers, useSearchPlaces, getDisplayName, getAvatarUrl, type User, type Place } from "@/lib/api";

type SearchTab = 'places' | 'people';
type SortOption = 'relevance' | 'community_rating';

export default function Search() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchTab>('places');
  const [sortOption, setSortOption] = useState<SortOption>('relevance');
  
  const { data: users = [], isLoading: usersLoading } = useSearchUsers(debouncedQuery);
  const { data: places = [], isLoading: placesLoading } = useSearchPlaces(
    debouncedQuery,
    sortOption === 'community_rating' ? 'community_rating' : undefined
  );

  const isLoading = activeTab === 'places' ? placesLoading : usersLoading;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'places' ? "Search places..." : "Search people..."}
              className="pl-10 pr-10 bg-gray-50 border-0 focus-visible:ring-[#9B2335]"
              autoFocus
              data-testid="input-search"
            />
            {searchQuery && (
              <button 
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                data-testid="button-clear-search"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            )}
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex px-4 pb-3 gap-2">
          <button
            onClick={() => setActiveTab('places')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'places'
                ? 'bg-[#9B2335] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            data-testid="tab-places"
          >
            <div className="flex items-center justify-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>Places</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('people')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'people'
                ? 'bg-[#9B2335] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            data-testid="tab-people"
          >
            <div className="flex items-center justify-center gap-2">
              <Users className="h-4 w-4" />
              <span>People</span>
            </div>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {!debouncedQuery ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              {activeTab === 'places' ? (
                <MapPin className="h-10 w-10 text-gray-400" />
              ) : (
                <Users className="h-10 w-10 text-gray-400" />
              )}
            </div>
            <h3 className="font-medium text-gray-900 mb-2">
              {activeTab === 'places' ? 'Find Places' : 'Find People'}
            </h3>
            <p className="text-gray-500 text-sm max-w-[250px]">
              {activeTab === 'places' 
                ? 'Search for restaurants, cafes, bars, museums, and more in NYC'
                : 'Search by name or username to discover and connect with others'
              }
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9B2335] mb-4" />
            <p className="text-gray-500 text-sm">Searching...</p>
          </div>
        ) : activeTab === 'places' ? (
          places.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <SearchIcon className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 mb-2">No Places Found</h3>
              <p className="text-gray-500 text-sm">
                No places found for "{debouncedQuery}"
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-500">
                  {places.length} {places.length === 1 ? 'place' : 'places'} found
                </p>
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1" data-testid="sort-control">
                  <button
                    onClick={() => setSortOption('relevance')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      sortOption === 'relevance'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    data-testid="sort-relevance"
                  >
                    <ArrowUpDown className="h-3 w-3" />
                    Best Match
                  </button>
                  <button
                    onClick={() => setSortOption('community_rating')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      sortOption === 'community_rating'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    data-testid="sort-community-rating"
                  >
                    <Star className="h-3 w-3" />
                    Community
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {places.map((place, index) => (
                  <motion.div
                    key={place.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <PlaceCard place={place} onClick={() => navigate(`/home?place=${place.id}`)} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )
        ) : (
          users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <SearchIcon className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 mb-2">No Results</h3>
              <p className="text-gray-500 text-sm">
                No one found for "{debouncedQuery}"
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-3">
                {users.length} {users.length === 1 ? 'person' : 'people'} found
              </p>
              <AnimatePresence>
                {users.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <UserCard user={user} onClick={() => navigate(`/profile/${user.id}`)} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function PlaceCard({ place, onClick }: { place: Place; onClick: () => void }) {
  const getPlaceTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'restaurant': 'Restaurant',
      'bar': 'Bar',
      'cafe': 'Cafe',
      'gym': 'Gym',
      'vintage_shop': 'Vintage Shop',
      'museum': 'Museum',
      'gallery': 'Gallery'
    };
    return labels[type] || type;
  };

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors text-left"
      data-testid={`place-card-${place.id}`}
    >
      <img
        src={place.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100'}
        alt={place.name}
        className="w-16 h-16 rounded-xl object-cover border border-gray-100"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{place.name}</h3>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-[#9B2335] font-medium">{getPlaceTypeLabel(place.type)}</span>
          <span className="text-gray-300">•</span>
          <span className="text-xs text-gray-500">{place.price}</span>
          <span className="text-gray-300">•</span>
          <div className="flex items-center gap-0.5">
            <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
            <span className="text-xs text-gray-600">{place.rating.toFixed(1)}</span>
          </div>
        </div>
        {place.reviewCount != null && place.reviewCount > 0 && place.communityRating != null && (
          <div className="flex items-center gap-1 mt-1" data-testid={`community-rating-${place.id}`}>
            <Star className="h-3 w-3 text-[#9B2335] fill-[#9B2335]" />
            <span className="text-xs text-gray-700 font-medium">{place.communityRating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({place.reviewCount} {place.reviewCount === 1 ? 'review' : 'reviews'})</span>
          </div>
        )}
        {place.tags && place.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {place.tags.slice(0, 3).map(tag => (
              <span 
                key={tag} 
                className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded-full"
              >
                {tag}
              </span>
            ))}
            {place.tags.length > 3 && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-full">
                +{place.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

function UserCard({ user, onClick }: { user: User; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors text-left"
      data-testid={`user-card-${user.id}`}
    >
      <img
        src={getAvatarUrl(user)}
        alt={getDisplayName(user)}
        className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{getDisplayName(user)}</h3>
        <p className="text-sm text-gray-500">@{user.username || 'user'}</p>
        {user.bio && (
          <p className="text-xs text-gray-400 truncate mt-1">{user.bio}</p>
        )}
        {user.favoriteVibes && user.favoriteVibes.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {user.favoriteVibes.slice(0, 3).map(vibe => (
              <span 
                key={vibe} 
                className="px-2 py-0.5 bg-[#9B2335]/10 text-[#9B2335] text-[10px] rounded-full font-medium"
              >
                {vibe}
              </span>
            ))}
            {user.favoriteVibes.length > 3 && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-full">
                +{user.favoriteVibes.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
