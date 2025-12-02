import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Heart, MessageCircle, UserPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStories, useSearchUsers, useLikeStory, getDisplayName, getAvatarUrl } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

export default function StoriesView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<'feed' | 'search'>('feed');
  
  const { data: stories = [], isLoading: storiesLoading } = useStories();
  const { data: searchResults = [] } = useSearchUsers(searchTerm);
  const likeStoryMutation = useLikeStory();

  const handleLike = (storyId: string) => {
    likeStoryMutation.mutate(storyId);
  };

  if (storiesLoading && activeTab === 'feed') {
    return (
      <div className="h-full w-full bg-[#fdfbf7] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#9B2335] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading stories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#fdfbf7] flex flex-col">
      {/* Header */}
      <div className="p-4 pb-2 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-black/5">
        <h2 className="text-xl font-display font-bold text-[#9B2335] italic">Stories</h2>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            className={activeTab === 'search' ? "bg-black/5" : ""}
            onClick={() => setActiveTab('search')}
            data-testid="button-search-toggle"
          >
            <Search className="h-5 w-5 text-black" />
          </Button>
          <Button 
            size="icon"
            className="bg-[#9B2335] hover:bg-[#9B2335]/90 text-white rounded-full"
            onClick={() => alert("Post creation coming soon!")}
            data-testid="button-create-post"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto hide-scrollbar">
        {activeTab === 'search' ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 space-y-4"
          >
            <Input 
              placeholder="Search friends..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border-black/10"
              data-testid="input-search-users"
            />
            
            <div className="space-y-2">
              {searchResults.map(user => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-black/5 shadow-sm" data-testid={`user-card-${user.id}`}>
                  <div className="flex items-center gap-3">
                    <img src={getAvatarUrl(user)} alt={user.username || 'user'} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="font-medium text-sm" data-testid={`text-fullname-${user.id}`}>{getDisplayName(user)}</p>
                      <p className="text-xs text-gray-500" data-testid={`text-username-${user.id}`}>@{user.username || 'user'}</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="default"
                    className="bg-black text-white"
                    data-testid={`button-follow-${user.id}`}
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    Follow
                  </Button>
                </div>
              ))}
              {searchTerm && searchResults.length === 0 && (
                <p className="text-center text-gray-500 py-8">No users found</p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-0"
          >
            {stories.map(story => {
              const timeAgo = formatDistanceToNow(new Date(story.createdAt), { addSuffix: true });
              return (
                <div key={story.id} className="relative border-b border-black/5 pb-6 mb-6 last:mb-20 last:border-0" data-testid={`story-${story.id}`}>
                  <div className="p-3 flex items-center gap-2">
                    <img src={getAvatarUrl(story.user)} className="w-8 h-8 rounded-full ring-2 ring-offset-2 ring-accent/50" />
                    <span className="font-medium text-sm" data-testid={`text-author-${story.id}`}>{story.user?.username || 'user'}</span>
                    <span className="text-xs text-gray-400" data-testid={`text-timestamp-${story.id}`}>• {timeAgo}</span>
                  </div>
                  
                  <div className="aspect-[4/5] w-full bg-gray-100 relative overflow-hidden">
                    <img src={story.image} className="w-full h-full object-cover" alt={story.caption} data-testid={`img-story-${story.id}`} />
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent pt-12">
                      <div className="flex items-center gap-2 mb-2">
                         <span className="px-2 py-1 bg-black/40 backdrop-blur-md rounded-md text-white text-xs border border-white/20" data-testid={`text-location-${story.id}`}>
                           📍 {story.location}
                         </span>
                      </div>
                      <p className="text-white text-sm font-medium drop-shadow-md" data-testid={`text-caption-${story.id}`}>{story.caption}</p>
                    </div>
                  </div>

                  <div className="px-4 pt-3 flex items-center gap-4">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="hover:bg-red-50 hover:text-red-500"
                      onClick={() => handleLike(story.id)}
                      data-testid={`button-like-${story.id}`}
                    >
                      <Heart className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" data-testid={`button-comment-${story.id}`}>
                      <MessageCircle className="h-6 w-6" />
                    </Button>
                    <div className="flex-1" />
                    <span className="text-sm font-bold text-gray-800" data-testid={`text-likes-${story.id}`}>{story.likes} likes</span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
