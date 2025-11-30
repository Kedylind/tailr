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
}

export interface City {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
}

export const CITIES: City[] = [
  { id: 'nyc', name: 'New York City', center: [40.7580, -73.9855], zoom: 14 },
  { id: 'newhaven', name: 'New Haven', center: [41.3083, -72.9279], zoom: 14 },
  { id: 'boston', name: 'Boston', center: [42.3601, -71.0589], zoom: 14 },
  { id: 'miami', name: 'Miami', center: [25.7617, -80.1918], zoom: 14 }
];

export interface User {
  id: string;
  username: string;
  fullName: string;
  avatar: string | null;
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

// API Functions
async function fetchPlaces(city?: string): Promise<Place[]> {
  const url = city ? `/api/places?city=${city}` : "/api/places";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch places");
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

async function likeStory(storyId: string) {
  const res = await fetch(`/api/stories/${storyId}/like`, {
    method: "POST"
  });
  if (!res.ok) throw new Error("Failed to like story");
  return res.json();
}

// React Query Hooks
export function usePlaces(city?: string) {
  return useQuery({
    queryKey: ["places", city],
    queryFn: () => fetchPlaces(city)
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

export function useFollowUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ followerId, followingId }: { followerId: string; followingId: string }) =>
      followUser(followerId, followingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    }
  });
}

export function useUnfollowUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ followerId, followingId }: { followerId: string; followingId: string }) =>
      unfollowUser(followerId, followingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    }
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
