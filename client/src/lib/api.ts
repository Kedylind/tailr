import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Types matching backend schema
export interface Place {
  id: string;
  name: string;
  type: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number;
  price: string;
  tags: string[];
  description: string;
  image: string;
  hours: string | null;
  communityRating?: number | null;
  reviewCount?: number;
}

export interface City {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
}

export const CITIES: City[] = [
  { id: 'nyc', name: 'New York City', center: [40.7580, -73.9855], zoom: 14 }
];

export interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  username: string | null;
  bio: string | null;
  favoriteVibes: string[] | null;
  points: number;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
  followerCount?: number;
  followingCount?: number;
}

export function getDisplayName(user: User | null | undefined): string {
  if (!user) return 'User';
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
  if (user.firstName) return user.firstName;
  if (user.username) return user.username;
  return 'User';
}

export function getAvatarUrl(user: User | null | undefined): string {
  if (user?.profileImageUrl) return user.profileImageUrl;
  return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200';
}

export interface Post {
  id: string;
  userId: string;
  placeId: string | null;
  image: string;
  caption: string | null;
  vibeTags: string[] | null;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  user?: User;
  place?: Place | null;
  isLiked?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  text: string;
  createdAt: string;
  user?: User;
}

export interface List {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  isPublic: number;
  createdAt: string;
  items?: ListItem[];
}

export interface ListItem {
  id: string;
  listId: string;
  placeId: string;
  note: string | null;
  createdAt: string;
  place?: Place;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  actorId: string | null;
  postId: string | null;
  placeId: string | null;
  message: string;
  isRead: number;
  createdAt: string;
  actor?: User;
}

export interface Story {
  id: string;
  userId: string;
  placeId: string | null;
  image: string;
  caption: string;
  location: string;
  likes: number;
  createdAt: string;
  user?: User;
}

export interface Review {
  id: string;
  userId: string;
  placeId: string;
  rating: number;
  text: string | null;
  createdAt: string;
  user?: User;
}

export interface PlaceReviewsData {
  reviews: Review[];
  avgRating: number | null;
}

// API Functions
async function fetchPlaces(city?: string): Promise<Place[]> {
  const url = city ? `/api/places?city=${city}` : "/api/places";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch places");
  return res.json();
}

async function fetchUser(id: string): Promise<User> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error("Failed to fetch user");
  return res.json();
}

async function updateUser(id: string, data: Partial<User>): Promise<User> {
  const res = await fetch(`/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to update user");
  return res.json();
}

async function fetchFeed(userId: string): Promise<Post[]> {
  const res = await fetch(`/api/feed/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch feed");
  return res.json();
}

async function fetchUserPosts(userId: string): Promise<Post[]> {
  const res = await fetch(`/api/posts/user/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch user posts");
  return res.json();
}

async function fetchRecentCheckIns(city?: string): Promise<Post[]> {
  const url = city ? `/api/checkins?city=${city}` : "/api/checkins";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch check-ins");
  return res.json();
}

async function createPost(data: { userId: string; placeId?: string; image: string; caption?: string; vibeTags?: string[] }): Promise<Post> {
  const res = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to create post");
  return res.json();
}

async function likePost(postId: string, userId: string) {
  const res = await fetch(`/api/posts/${postId}/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error("Failed to like post");
  return res.json();
}

async function unlikePost(postId: string, userId: string) {
  const res = await fetch(`/api/posts/${postId}/like`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error("Failed to unlike post");
  return res.json();
}

async function fetchPostComments(postId: string): Promise<Comment[]> {
  const res = await fetch(`/api/posts/${postId}/comments`);
  if (!res.ok) throw new Error("Failed to fetch comments");
  return res.json();
}

async function createComment(data: { postId: string; userId: string; text: string }): Promise<Comment> {
  const res = await fetch("/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to create comment");
  return res.json();
}

async function fetchSavedPlaces(userId: string): Promise<Place[]> {
  const res = await fetch(`/api/saved/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch saved places");
  return res.json();
}

async function savePlace(userId: string, placeId: string) {
  const res = await fetch("/api/saved", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, placeId })
  });
  if (!res.ok) throw new Error("Failed to save place");
  return res.json();
}

async function unsavePlace(userId: string, placeId: string) {
  const res = await fetch("/api/saved", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, placeId })
  });
  if (!res.ok) throw new Error("Failed to unsave place");
  return res.json();
}

async function fetchUserLists(userId: string): Promise<List[]> {
  const res = await fetch(`/api/lists/user/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch lists");
  return res.json();
}

async function fetchUserPublicLists(userId: string): Promise<List[]> {
  const res = await fetch(`/api/lists/user/${userId}/public`);
  if (!res.ok) throw new Error("Failed to fetch public lists");
  return res.json();
}

async function fetchList(id: string): Promise<List> {
  const res = await fetch(`/api/lists/${id}`);
  if (!res.ok) throw new Error("Failed to fetch list");
  return res.json();
}

async function createList(data: { userId: string; name: string; description?: string }): Promise<List> {
  const res = await fetch("/api/lists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to create list");
  return res.json();
}

async function addToList(listId: string, placeId: string, note?: string) {
  const res = await fetch(`/api/lists/${listId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placeId, note })
  });
  if (!res.ok) throw new Error("Failed to add to list");
  return res.json();
}

async function removeFromList(listId: string, placeId: string) {
  const res = await fetch(`/api/lists/${listId}/items/${placeId}`, {
    method: "DELETE"
  });
  if (!res.ok) throw new Error("Failed to remove from list");
  return res.json();
}

async function fetchNotifications(userId: string): Promise<Notification[]> {
  const res = await fetch(`/api/notifications/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch notifications");
  return res.json();
}

async function fetchUnreadCount(userId: string): Promise<{ count: number }> {
  const res = await fetch(`/api/notifications/${userId}/unread`);
  if (!res.ok) throw new Error("Failed to fetch unread count");
  return res.json();
}

async function markNotificationRead(id: string) {
  const res = await fetch(`/api/notifications/${id}/read`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to mark notification read");
  return res.json();
}

async function markAllNotificationsRead(userId: string) {
  const res = await fetch(`/api/notifications/${userId}/read-all`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to mark all notifications read");
  return res.json();
}

async function fetchStories(): Promise<Story[]> {
  const res = await fetch("/api/stories");
  if (!res.ok) throw new Error("Failed to fetch stories");
  return res.json();
}

async function searchUsers(query: string): Promise<User[]> {
  const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error("Failed to search users");
  return res.json();
}

async function searchPlaces(query: string, sort?: string): Promise<Place[]> {
  const params = new URLSearchParams({ q: query });
  if (sort) params.set("sort", sort);
  const res = await fetch(`/api/places/search?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to search places");
  return res.json();
}

async function followUser(followerId: string, followingId: string) {
  const res = await fetch("/api/follow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ followerId, followingId })
  });
  if (!res.ok) throw new Error("Failed to follow user");
  return res.json();
}

async function unfollowUser(followerId: string, followingId: string) {
  const res = await fetch("/api/follow", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ followerId, followingId })
  });
  if (!res.ok) throw new Error("Failed to unfollow user");
  return res.json();
}

async function checkFollowing(followerId: string, followingId: string): Promise<{ isFollowing: boolean }> {
  const res = await fetch(`/api/follow/check?followerId=${followerId}&followingId=${followingId}`);
  if (!res.ok) throw new Error("Failed to check follow status");
  return res.json();
}

async function fetchFollowers(userId: string): Promise<User[]> {
  const res = await fetch(`/api/followers/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch followers");
  return res.json();
}

async function fetchFollowing(userId: string): Promise<User[]> {
  const res = await fetch(`/api/following/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch following");
  return res.json();
}

async function likeStory(storyId: string) {
  const res = await fetch(`/api/stories/${storyId}/like`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to like story");
  return res.json();
}

export interface PlacePhoto {
  id?: string;
  userId?: string;
  url: string;
  attribution: string;
  caption?: string | null;
  addedBy?: string;
  isCommunity?: boolean;
}

async function fetchPlacePhotos(placeId: string): Promise<{ photos: PlacePhoto[] }> {
  const res = await fetch(`/api/places/${placeId}/photos`);
  if (!res.ok) throw new Error("Failed to fetch place photos");
  return res.json();
}

async function addPlacePhoto(placeId: string, data: { url: string; caption?: string }): Promise<void> {
  const res = await fetch(`/api/places/${placeId}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to add photo');
  }
}

// React Query Hooks
export function usePlaces(city?: string) {
  return useQuery({
    queryKey: ["places", city],
    queryFn: () => fetchPlaces(city)
  });
}

export function usePlacePhotos(placeId: string | null) {
  return useQuery({
    queryKey: ["placePhotos", placeId],
    queryFn: () => fetchPlacePhotos(placeId!),
    enabled: !!placeId
  });
}

export function useAddPlacePhoto(placeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { url: string; caption?: string }) => addPlacePhoto(placeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["placePhotos", placeId] });
    }
  });
}

async function deletePlacePhoto(placeId: string, photoId: string): Promise<void> {
  const res = await fetch(`/api/places/${placeId}/photos/${photoId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete photo');
  }
}

export function useDeletePlacePhoto(placeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (photoId: string) => deletePlacePhoto(placeId, photoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["placePhotos", placeId] });
    }
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => fetchUser(id),
    enabled: !!id
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<User> }) => updateUser(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["user", id] });
    }
  });
}

export function useFeed(userId: string) {
  return useQuery({
    queryKey: ["feed", userId],
    queryFn: () => fetchFeed(userId),
    enabled: !!userId
  });
}

export function useUserPosts(userId: string) {
  return useQuery({
    queryKey: ["posts", "user", userId],
    queryFn: () => fetchUserPosts(userId),
    enabled: !!userId
  });
}

export function useRecentCheckIns(city?: string) {
  return useQuery({
    queryKey: ["checkins", city],
    queryFn: () => fetchRecentCheckIns(city)
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
    }
  });
}

export function useLikePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId }: { postId: string; userId: string }) => likePost(postId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    }
  });
}

export function useUnlikePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId }: { postId: string; userId: string }) => unlikePost(postId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    }
  });
}

export function usePostComments(postId: string) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => fetchPostComments(postId),
    enabled: !!postId
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createComment,
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    }
  });
}

export function useSavedPlaces(userId: string) {
  return useQuery({
    queryKey: ["saved", userId],
    queryFn: () => fetchSavedPlaces(userId),
    enabled: !!userId
  });
}

export function useSavePlace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, placeId }: { userId: string; placeId: string; place?: Place }) =>
      savePlace(userId, placeId),
    onMutate: async ({ userId, placeId, place }) => {
      await queryClient.cancelQueries({ queryKey: ["saved", userId] });
      const snapshot = queryClient.getQueryData<Place[]>(["saved", userId]);
      if (place) {
        queryClient.setQueryData<Place[]>(["saved", userId], (old) =>
          old ? [...old.filter(p => p.id !== placeId), place] : [place]
        );
      }
      return { snapshot, userId };
    },
    onError: (_err, _vars, context) => {
      if (context && context.snapshot !== undefined) {
        queryClient.setQueryData(["saved", context.userId], context.snapshot);
      }
    },
    onSettled: (_data, _err, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["saved", userId] });
    }
  });
}

export function useUnsavePlace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, placeId }: { userId: string; placeId: string }) =>
      unsavePlace(userId, placeId),
    onMutate: async ({ userId, placeId }) => {
      await queryClient.cancelQueries({ queryKey: ["saved", userId] });
      const snapshot = queryClient.getQueryData<Place[]>(["saved", userId]);
      queryClient.setQueryData<Place[]>(["saved", userId], (old) =>
        old ? old.filter(p => p.id !== placeId) : []
      );
      return { snapshot, userId };
    },
    onError: (_err, _vars, context) => {
      if (context && context.snapshot !== undefined) {
        queryClient.setQueryData(["saved", context.userId], context.snapshot);
      }
    },
    onSettled: (_data, _err, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["saved", userId] });
    }
  });
}

export function useUserLists(userId: string) {
  return useQuery({
    queryKey: ["lists", userId],
    queryFn: () => fetchUserLists(userId),
    enabled: !!userId
  });
}

export function useUserPublicLists(userId: string) {
  return useQuery({
    queryKey: ["publicLists", userId],
    queryFn: () => fetchUserPublicLists(userId),
    enabled: !!userId
  });
}

export function useList(id: string) {
  return useQuery({
    queryKey: ["list", id],
    queryFn: () => fetchList(id),
    enabled: !!id
  });
}

export function useCreateList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lists"] });
    }
  });
}

export function useAddToList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, placeId, note }: { listId: string; placeId: string; note?: string }) => 
      addToList(listId, placeId, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["list"] });
      queryClient.invalidateQueries({ queryKey: ["lists"] });
    }
  });
}

export function useRemoveFromList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, placeId }: { listId: string; placeId: string }) => removeFromList(listId, placeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["list"] });
      queryClient.invalidateQueries({ queryKey: ["lists"] });
    }
  });
}

export function useNotifications(userId: string) {
  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => fetchNotifications(userId),
    enabled: !!userId
  });
}

export function useUnreadCount(userId: string) {
  return useQuery({
    queryKey: ["unreadCount", userId],
    queryFn: () => fetchUnreadCount(userId),
    enabled: !!userId,
    refetchInterval: 30000
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unreadCount"] });
    }
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unreadCount"] });
    }
  });
}

export function useStories() {
  return useQuery({
    queryKey: ["stories"],
    queryFn: fetchStories
  });
}

export function useSearchUsers(query: string) {
  return useQuery({
    queryKey: ["users", "search", query],
    queryFn: () => searchUsers(query),
    enabled: query.length > 0
  });
}

export function useSearchPlaces(query: string, sort?: string) {
  return useQuery({
    queryKey: ["places", "search", query, sort],
    queryFn: () => searchPlaces(query, sort),
    enabled: query.length > 0
  });
}

export function useFollowUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ followerId, followingId }: { followerId: string; followingId: string }) =>
      followUser(followerId, followingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
    }
  });
}

export function useUnfollowUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ followerId, followingId }: { followerId: string; followingId: string }) =>
      unfollowUser(followerId, followingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
    }
  });
}

export function useFollowers(userId: string) {
  return useQuery({
    queryKey: ["followers", userId],
    queryFn: () => fetchFollowers(userId),
    enabled: !!userId
  });
}

export function useFollowing(userId: string) {
  return useQuery({
    queryKey: ["following", userId],
    queryFn: () => fetchFollowing(userId),
    enabled: !!userId
  });
}

export function useLikeStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storyId: string) => likeStory(storyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
    }
  });
}

async function fetchPlaceReviews(placeId: string): Promise<PlaceReviewsData> {
  const res = await fetch(`/api/places/${placeId}/reviews`);
  if (!res.ok) throw new Error("Failed to fetch reviews");
  return res.json();
}

async function submitReview(placeId: string, data: { rating: number; text?: string }): Promise<Review> {
  const res = await fetch(`/api/places/${placeId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Failed to submit review" }));
    throw new Error(err.error || "Failed to submit review");
  }
  return res.json();
}

export function usePlaceReviews(placeId: string | null) {
  return useQuery({
    queryKey: ["reviews", placeId],
    queryFn: () => fetchPlaceReviews(placeId!),
    enabled: !!placeId,
  });
}

export function useSubmitReview(placeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { rating: number; text?: string }) => submitReview(placeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", placeId] });
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
}

async function updateReview(placeId: string, reviewId: string, data: { rating: number; text?: string }): Promise<Review> {
  const res = await fetch(`/api/places/${placeId}/reviews/${reviewId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Failed to update review" }));
    throw new Error(err.error || "Failed to update review");
  }
  return res.json();
}

async function deleteReview(placeId: string, reviewId: string): Promise<void> {
  const res = await fetch(`/api/places/${placeId}/reviews/${reviewId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Failed to delete review" }));
    throw new Error(err.error || "Failed to delete review");
  }
}

export function useUpdateReview(placeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, data }: { reviewId: string; data: { rating: number; text?: string } }) =>
      updateReview(placeId, reviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", placeId] });
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
}

export function useDeleteReview(placeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => deleteReview(placeId, reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", placeId] });
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
}

export async function logout() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include"
  });
  if (!response.ok) {
    throw new Error("Logout failed");
  }
  window.location.href = "/";
}
