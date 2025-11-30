import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search as SearchIcon, X, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearchUsers, type User } from "@/lib/api";

export default function Search() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  
  const { data: users = [], isLoading } = useSearchUsers(debouncedQuery);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    const timer = setTimeout(() => {
      setDebouncedQuery(value);
    }, 300);
    return () => clearTimeout(timer);
  };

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
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search people..."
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
      </div>

      {/* Content */}
      <div className="p-4">
        {!debouncedQuery ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Users className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Find People</h3>
            <p className="text-gray-500 text-sm max-w-[250px]">
              Search by name or username to discover and connect with others
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9B2335] mb-4" />
            <p className="text-gray-500 text-sm">Searching...</p>
          </div>
        ) : users.length === 0 ? (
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
        )}
      </div>
    </div>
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
        src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
        alt={user.fullName}
        className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{user.fullName}</h3>
        <p className="text-sm text-gray-500">@{user.username}</p>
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
