import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Heart, MessageCircle, UserPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_USERS, MOCK_STORIES, User } from "@/lib/mockSocialData";

export default function StoriesView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<'feed' | 'search'>('feed');
  const [users, setUsers] = useState(MOCK_USERS);

  const handleFollowToggle = (userId: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, isFollowing: !user.isFollowing } : user
    ));
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full w-full bg-[#fdfbf7] flex flex-col">
      {/* Header */}
      <div className="p-4 pb-2 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-black/5">
        <h2 className="text-xl font-display font-bold text-[#000080] italic">Stories</h2>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            className={activeTab === 'search' ? "bg-black/5" : ""}
            onClick={() => setActiveTab('search')}
          >
            <Search className="h-5 w-5 text-black" />
          </Button>
          <Button 
            size="icon"
            className="bg-[#000080] hover:bg-[#000080]/90 text-white rounded-full"
            onClick={() => alert("Post creation mockup")}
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
            />
            
            <div className="space-y-2">
              {filteredUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-black/5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="font-medium text-sm">{user.fullName}</p>
                      <p className="text-xs text-gray-500">@{user.username}</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant={user.isFollowing ? "outline" : "default"}
                    className={user.isFollowing ? "border-black/10 text-black" : "bg-black text-white"}
                    onClick={() => handleFollowToggle(user.id)}
                  >
                    {user.isFollowing ? <Check className="h-3 w-3 mr-1" /> : <UserPlus className="h-3 w-3 mr-1" />}
                    {user.isFollowing ? "Following" : "Follow"}
                  </Button>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-0"
          >
            {MOCK_STORIES.map(story => {
              const user = users.find(u => u.id === story.userId);
              return (
                <div key={story.id} className="relative border-b border-black/5 pb-6 mb-6 last:mb-20 last:border-0">
                  <div className="p-3 flex items-center gap-2">
                    <img src={user?.avatar} className="w-8 h-8 rounded-full ring-2 ring-offset-2 ring-accent/50" />
                    <span className="font-medium text-sm">{user?.username}</span>
                    <span className="text-xs text-gray-400">• {story.timestamp}</span>
                  </div>
                  
                  <div className="aspect-[4/5] w-full bg-gray-100 relative overflow-hidden">
                    <img src={story.image} className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent pt-12">
                      <div className="flex items-center gap-2 mb-2">
                         <span className="px-2 py-1 bg-black/40 backdrop-blur-md rounded-md text-white text-xs border border-white/20">
                           📍 {story.location}
                         </span>
                      </div>
                      <p className="text-white text-sm font-medium drop-shadow-md">{story.caption}</p>
                    </div>
                  </div>

                  <div className="px-4 pt-3 flex items-center gap-4">
                    <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-500">
                      <Heart className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <MessageCircle className="h-6 w-6" />
                    </Button>
                    <div className="flex-1" />
                    <span className="text-sm font-bold text-gray-800">{story.likes} likes</span>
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
