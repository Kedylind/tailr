import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, MapPin, Send, MoreHorizontal, Plus, ArrowLeft, Bookmark, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/lib/userContext";
import { useFeed, useLikePost, useUnlikePost, useCreateComment, usePostComments, useSavePlace, type Post, type Comment } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

function PostCard({ post, currentUserId }: { post: Post; currentUserId: string }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post.likesCount || 0);
  
  const likeMutation = useLikePost();
  const unlikeMutation = useUnlikePost();
  const commentMutation = useCreateComment();
  const savePlace = useSavePlace();
  const { data: comments = [] } = usePostComments(showComments ? post.id : '');

  const handleLike = () => {
    if (liked) {
      unlikeMutation.mutate({ postId: post.id, userId: currentUserId });
      setLiked(false);
      setLikeCount(prev => Math.max(0, prev - 1));
    } else {
      likeMutation.mutate({ postId: post.id, userId: currentUserId });
      setLiked(true);
      setLikeCount(prev => prev + 1);
    }
  };

  const handleComment = () => {
    if (!commentText.trim()) return;
    commentMutation.mutate({ postId: post.id, userId: currentUserId, text: commentText });
    setCommentText('');
  };

  const handleSavePlace = () => {
    if (post.placeId) {
      savePlace.mutate({ userId: currentUserId, placeId: post.placeId });
    }
  };

  return (
    <div className="bg-white border-b border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <img 
            src={post.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} 
            alt={post.user?.fullName}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <div className="font-medium text-gray-900 text-sm">{post.user?.fullName}</div>
            {post.place && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="h-3 w-3" />
                {post.place.name}
              </div>
            )}
          </div>
        </div>
        <button className="p-2" data-testid={`post-menu-${post.id}`}>
          <MoreHorizontal className="h-5 w-5 text-gray-400" />
        </button>
      </div>

      {/* Image */}
      <div className="aspect-square relative">
        <img 
          src={post.image} 
          alt="" 
          className="w-full h-full object-cover"
          data-testid={`post-image-${post.id}`}
        />
      </div>

      {/* Actions */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} data-testid={`like-${post.id}`}>
              <Heart className={`h-6 w-6 transition-colors ${liked ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
            </button>
            <button onClick={() => setShowComments(!showComments)} data-testid={`comment-${post.id}`}>
              <MessageCircle className="h-6 w-6 text-gray-700" />
            </button>
            <button data-testid={`share-${post.id}`}>
              <Send className="h-6 w-6 text-gray-700" />
            </button>
          </div>
          {post.place && (
            <button onClick={handleSavePlace} data-testid={`save-place-${post.id}`}>
              <Bookmark className="h-6 w-6 text-gray-700" />
            </button>
          )}
        </div>

        {/* Likes Count */}
        <div className="font-medium text-sm mb-1" data-testid={`likes-count-${post.id}`}>
          {likeCount} likes
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="text-sm">
            <span className="font-medium">{post.user?.username}</span>{' '}
            <span className="text-gray-700">{post.caption}</span>
          </p>
        )}

        {/* Vibe Tags */}
        {post.vibeTags && post.vibeTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {post.vibeTags.map(tag => (
              <span key={tag} className="text-[#9B2335] text-xs font-medium">#{tag}</span>
            ))}
          </div>
        )}

        {/* Comments Preview */}
        {post.commentsCount > 0 && !showComments && (
          <button 
            onClick={() => setShowComments(true)}
            className="text-gray-400 text-sm mt-1"
            data-testid={`view-comments-${post.id}`}
          >
            View all {post.commentsCount} comments
          </button>
        )}

        {/* Time */}
        <div className="text-gray-400 text-xs mt-1 uppercase">
          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
        </div>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-100 overflow-hidden"
          >
            <div className="max-h-48 overflow-y-auto p-3 space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-2">
                  <img 
                    src={comment.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50'} 
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{comment.user?.username}</span>{' '}
                      <span className="text-gray-700">{comment.text}</span>
                    </p>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <div className="text-center text-gray-400 text-sm py-2">No comments yet</div>
              )}
            </div>
            <div className="flex items-center gap-2 p-3 border-t border-gray-100">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-gray-50 border-0 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                data-testid={`comment-input-${post.id}`}
              />
              <Button 
                onClick={handleComment} 
                disabled={!commentText.trim()}
                variant="ghost" 
                size="sm"
                className="text-[#9B2335] font-medium"
                data-testid={`post-comment-${post.id}`}
              >
                Post
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Feed() {
  const [, navigate] = useLocation();
  const { currentUser } = useCurrentUser();
  const { data: posts = [], isLoading } = useFeed(currentUser?.id || '');

  return (
    <div className="h-full flex flex-col bg-[#fdfbf7] overflow-hidden">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate('/home')} className="p-2 -ml-2" data-testid="button-back">
            <ArrowLeft className="h-5 w-5 text-gray-700" />
          </button>
          <h1 className="font-display font-bold text-[#9B2335] italic text-xl">Feed</h1>
          <div className="flex items-center gap-1">
            <button onClick={() => navigate('/search')} className="p-2" data-testid="button-search">
              <Search className="h-5 w-5 text-gray-700" />
            </button>
            <button onClick={() => navigate('/checkin')} className="p-2 -mr-2" data-testid="button-create-post">
              <Plus className="h-5 w-5 text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      {/* Posts - Scrollable Container */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#9B2335]" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-medium text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-500 text-sm mb-4">Follow people to see their check-ins here</p>
            <Button onClick={() => navigate('/discovery')} className="bg-[#9B2335]">
              Discover Venues
            </Button>
          </div>
        ) : (
          <div className="pb-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={currentUser?.id || ''} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
