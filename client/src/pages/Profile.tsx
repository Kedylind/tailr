import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Bell, MapPin, Grid, Bookmark, Heart, Edit2, Check, X, List, Clock, FolderHeart, ChevronRight, Search, LogOut, Trophy, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/lib/userContext";
import { useUser, useUserPosts, useFollowers, useFollowing, useFollowUser, useUnfollowUser, useUpdateUser, useSavedPlaces, useUserPublicLists, getDisplayName, getAvatarUrl, logout, type Post, type Place, type List as ListType } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

const VIBE_OPTIONS = ['speakeasy', 'rooftop', 'coffee', 'brunch', 'date night', 'dancing', 'quiet', 'craft cocktails', 'live music', 'cozy'];

export default function Profile() {
  const params = useParams<{ id?: string }>();
  const [, navigate] = useLocation();
  const { currentUser, isLoading: isUserLoading, logout } = useCurrentUser();
  const [activeTab, setActiveTab] = useState<'visits' | 'saved'>('visits');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ bio: '', favoriteVibes: [] as string[] });
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  
  const profileId = params.id || currentUser?.id || '';
  const isOwnProfile = !params.id || params.id === currentUser?.id;
  
  const { data: user, isLoading: isProfileLoading } = useUser(profileId);
  const { data: posts = [] } = useUserPosts(profileId);
  const { data: followers = [] } = useFollowers(profileId);
  const { data: following = [] } = useFollowing(profileId);
  const { data: savedPlaces = [] } = useSavedPlaces(profileId);
  const { data: publicLists = [] } = useUserPublicLists(profileId);
  const followMutation = useFollowUser();
  const unfollowMutation = useUnfollowUser();
  const updateMutation = useUpdateUser();

  const isFollowing = currentUser ? followers.some(f => f.id === currentUser.id) : false;

  const handleFollow = () => {
    if (!currentUser || !user) return;
    if (isFollowing) {
      unfollowMutation.mutate({ followerId: currentUser.id, followingId: user.id });
    } else {
      followMutation.mutate({ followerId: currentUser.id, followingId: user.id });
    }
  };

  const startEditing = () => {
    if (user) {
      setEditData({
        bio: user.bio || '',
        favoriteVibes: user.favoriteVibes || []
      });
      setIsEditing(true);
    }
  };

  const queryClient = useQueryClient();
  
  const saveProfile = () => {
    if (!currentUser) return;
    updateMutation.mutate(
      { id: currentUser.id, data: editData },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
          queryClient.invalidateQueries({ queryKey: [`/api/users/${currentUser.id}`] });
          setIsEditing(false);
        }
      }
    );
  };

  const toggleVibe = (vibe: string) => {
    setEditData(prev => ({
      ...prev,
      favoriteVibes: prev.favoriteVibes.includes(vibe)
        ? prev.favoriteVibes.filter(v => v !== vibe)
        : [...prev.favoriteVibes, vibe]
    }));
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#9B2335] mx-auto mb-4" />
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex flex-col items-center justify-center p-6">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <X className="h-10 w-10 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
        <p className="text-gray-500 mb-6">This profile doesn't exist or has been removed.</p>
        <Button onClick={() => navigate('/home')} className="bg-[#9B2335]">
          Go Back Home
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#9B2335] italic text-lg">@{user.username}</h1>
          {isOwnProfile ? (
            <button onClick={() => navigate('/notifications')} className="p-2 -mr-2 relative" data-testid="button-notifications">
              <Bell className="h-5 w-5 text-gray-700" />
            </button>
          ) : (
            <div className="w-9" />
          )}
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-gradient-to-b from-[#9B2335]/5 to-transparent">
        <div className="p-6 pb-4">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative">
              <img 
                src={getAvatarUrl(user)} 
                alt={getDisplayName(user)}
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl"
                data-testid="img-avatar"
              />
              {isOwnProfile && (
                <button 
                  onClick={startEditing}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-[#9B2335] rounded-full flex items-center justify-center shadow-lg"
                >
                  <Edit2 className="h-4 w-4 text-white" />
                </button>
              )}
            </div>
            
            {/* Stats */}
            <div className="flex-1 pt-2">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-gray-900" data-testid="text-fullname">{user.firstName || user.username}'s Map</h2>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 rounded-full shadow-sm" data-testid="badge-points">
                    <Trophy className="h-3 w-3 text-white" />
                    <span className="text-xs font-bold text-white">{user.points || 0} pts</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-6 mt-3">
                <button onClick={() => setShowFollowers(true)} className="text-center" data-testid="button-followers">
                  <div className="font-bold text-gray-900 text-lg">{user.followerCount || followers.length}</div>
                  <div className="text-xs text-gray-500">Followers</div>
                </button>
                <button onClick={() => setShowFollowing(true)} className="text-center" data-testid="button-following">
                  <div className="font-bold text-gray-900 text-lg">{user.followingCount || following.length}</div>
                  <div className="text-xs text-gray-500">Following</div>
                </button>
                <div className="text-center">
                  <div className="font-bold text-gray-900 text-lg">{posts.length}</div>
                  <div className="text-xs text-gray-500">Check-ins</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="mt-4">
            {isEditing ? (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
              >
                <Textarea
                  value={editData.bio}
                  onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  className="resize-none bg-gray-50 border-0 mb-3"
                  rows={3}
                  data-testid="input-bio"
                />
                <div className="mb-3">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Your Vibes</label>
                  <div className="flex flex-wrap gap-2">
                    {VIBE_OPTIONS.map(vibe => (
                      <button
                        key={vibe}
                        onClick={() => toggleVibe(vibe)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          editData.favoriteVibes.includes(vibe)
                            ? 'bg-[#9B2335] text-white shadow-sm'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        data-testid={`vibe-${vibe}`}
                      >
                        {vibe}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={saveProfile} 
                    size="sm" 
                    className="bg-[#9B2335] hover:bg-[#9B2335]/90 flex-1"
                    disabled={updateMutation.isPending}
                  >
                    <Check className="h-4 w-4 mr-1" /> 
                    {updateMutation.isPending ? 'Saving...' : 'Save'}
                  </Button>
                  <Button onClick={() => setIsEditing(false)} size="sm" variant="outline">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                <p className="text-gray-600 text-sm leading-relaxed" data-testid="text-bio">
                  {user.bio || (isOwnProfile ? 'Tap the edit button to add a bio...' : 'No bio yet')}
                </p>
                {user.favoriteVibes && user.favoriteVibes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {user.favoriteVibes.map(vibe => (
                      <span key={vibe} className="px-3 py-1 bg-[#9B2335]/10 text-[#9B2335] text-xs rounded-full font-medium">
                        {vibe}
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Action Buttons */}
          {!isEditing && (
            <div className="mt-4 space-y-2">
              <div className="flex gap-2">
                {isOwnProfile ? (
                  <>
                    <Button 
                      onClick={() => navigate('/lists')} 
                      variant="outline" 
                      className="flex-1 border-gray-200"
                      data-testid="button-my-lists"
                    >
                      <List className="h-4 w-4 mr-2" />
                      My Lists
                    </Button>
                    <Button 
                      onClick={() => navigate('/discovery')} 
                      className="flex-1 bg-[#9B2335] hover:bg-[#9B2335]/90"
                      data-testid="button-discover"
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      Discover
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      onClick={handleFollow}
                      className={`flex-1 ${isFollowing ? 'bg-gray-100 text-gray-800 hover:bg-gray-200' : 'bg-[#9B2335] hover:bg-[#9B2335]/90'}`}
                      data-testid="button-follow"
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                    <Button variant="outline" className="border-gray-200">
                      Message
                    </Button>
                  </>
                )}
              </div>
              {isOwnProfile && (
                <Button 
                  onClick={() => logout()} 
                  variant="outline" 
                  className="w-full border-gray-200 text-gray-600"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-y border-gray-100 sticky top-[57px] z-10">
        <div className="flex">
          <button 
            onClick={() => setActiveTab('visits')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 border-b-2 transition-colors ${
              activeTab === 'visits' ? 'border-[#9B2335] text-[#9B2335]' : 'border-transparent text-gray-400'
            }`}
            data-testid="tab-visits"
          >
            <Clock className="h-5 w-5" />
            <span className="text-sm font-medium">Recent Visits</span>
          </button>
          <button 
            onClick={() => setActiveTab('saved')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 border-b-2 transition-colors ${
              activeTab === 'saved' ? 'border-[#9B2335] text-[#9B2335]' : 'border-transparent text-gray-400'
            }`}
            data-testid="tab-saved"
          >
            <FolderHeart className="h-5 w-5" />
            <span className="text-sm font-medium">Saved Spots</span>
          </button>
        </div>
      </div>

      {/* Recent Visits Tab */}
      {activeTab === 'visits' && (
        <div className="p-4">
          {posts.length > 0 ? (
            <div className="space-y-3">
              {posts.map((post) => (
                <motion.div 
                  key={post.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
                  whileTap={{ scale: 0.98 }}
                  data-testid={`visit-card-${post.id}`}
                >
                  <div className="flex">
                    <img 
                      src={post.image} 
                      alt="" 
                      className="w-28 h-28 object-cover"
                    />
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        {post.place ? (
                          <h3 className="font-semibold text-gray-900 text-sm">{post.place.name}</h3>
                        ) : (
                          <h3 className="font-semibold text-gray-500 text-sm italic">Unknown Place</h3>
                        )}
                        {post.caption && (
                          <p className="text-gray-600 text-xs mt-1 line-clamp-2">{post.caption}</p>
                        )}
                        {post.vibeTags && post.vibeTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {post.vibeTags.slice(0, 2).map(tag => (
                              <span key={tag} className="px-2 py-0.5 bg-[#9B2335]/10 text-[#9B2335] text-[10px] rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] text-gray-400">
                          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </span>
                        <div className="flex items-center gap-2 text-gray-400">
                          <span className="flex items-center gap-0.5 text-xs">
                            <Heart className="h-3 w-3" />
                            {post.likesCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 mb-2">No visits yet</h3>
              <p className="text-gray-500 text-sm mb-4">
                {isOwnProfile ? 'Check in to your first spot!' : 'No visits to show'}
              </p>
              {isOwnProfile && (
                <Button onClick={() => navigate('/checkin')} className="bg-[#9B2335]">
                  Check In Now
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Saved Spots Tab */}
      {activeTab === 'saved' && (
        <div className="p-4">
          {/* Public Lists Section */}
          {publicLists.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <List className="h-4 w-4" />
                {isOwnProfile ? 'Your Lists' : 'Public Lists'}
              </h3>
              <div className="space-y-2">
                {publicLists.map((list) => (
                  <motion.button
                    key={list.id}
                    onClick={() => navigate(`/lists/${list.id}`)}
                    className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-gray-200 transition-colors text-left"
                    whileTap={{ scale: 0.98 }}
                    data-testid={`list-card-${list.id}`}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-[#9B2335]/20 to-[#9B2335]/5 rounded-xl flex items-center justify-center">
                      <FolderHeart className="h-6 w-6 text-[#9B2335]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate">{list.name}</h4>
                      {list.description && (
                        <p className="text-xs text-gray-500 truncate">{list.description}</p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Saved Places Section */}
          {savedPlaces.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Bookmark className="h-4 w-4" />
                Saved Places
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {savedPlaces.map((place) => (
                  <motion.div
                    key={place.id}
                    className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                    whileTap={{ scale: 0.98 }}
                    data-testid={`saved-place-${place.id}`}
                  >
                    <img 
                      src={place.image} 
                      alt={place.name}
                      className="w-full h-24 object-cover"
                    />
                    <div className="p-2">
                      <h4 className="font-medium text-gray-900 text-sm truncate">{place.name}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-[10px] text-gray-400 capitalize">{place.type.replace(/_/g, ' ')}</span>
                      </div>
                      {place.reviewCount != null && place.reviewCount > 0 && place.communityRating != null && (
                        <div className="flex items-center gap-1 mt-1" data-testid={`saved-place-rating-${place.id}`}>
                          <Star className="h-3 w-3 text-[#9B2335] fill-[#9B2335]" />
                          <span className="text-[10px] font-medium text-gray-700">{place.communityRating.toFixed(1)}</span>
                          <span className="text-[10px] text-gray-400">({place.reviewCount})</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : publicLists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Bookmark className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 mb-2">No saved spots yet</h3>
              <p className="text-gray-500 text-sm mb-4">
                {isOwnProfile ? 'Save places you love to find them easily!' : 'No saved spots to show'}
              </p>
              {isOwnProfile && (
                <Button onClick={() => navigate('/discovery')} className="bg-[#9B2335]">
                  Discover Places
                </Button>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Followers/Following Modal */}
      <AnimatePresence>
        {(showFollowers || showFollowing) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end"
            onClick={() => { setShowFollowers(false); setShowFollowing(false); }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-t-3xl w-full max-h-[70vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-lg">{showFollowers ? 'Followers' : 'Following'}</h3>
                <button onClick={() => { setShowFollowers(false); setShowFollowing(false); }}>
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              <div className="overflow-y-auto max-h-[60vh]">
                {(showFollowers ? followers : following).map((u) => (
                  <motion.div 
                    key={u.id} 
                    className="flex items-center gap-3 p-4 border-b border-gray-50 hover:bg-gray-50"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setShowFollowers(false);
                      setShowFollowing(false);
                      navigate(`/profile/${u.id}`);
                    }}
                  >
                    <img 
                      src={getAvatarUrl(u)} 
                      alt={getDisplayName(u)}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{getDisplayName(u)}</div>
                      <div className="text-sm text-gray-500">@{u.username || 'user'}</div>
                    </div>
                  </motion.div>
                ))}
                {(showFollowers ? followers : following).length === 0 && (
                  <div className="p-8 text-center text-gray-400">
                    No {showFollowers ? 'followers' : 'following'} yet
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
