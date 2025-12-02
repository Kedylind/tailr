import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

async function fetchCurrentUser(): Promise<User | null> {
  const res = await fetch("/api/auth/user", {
    credentials: "include",
  });
  
  if (res.status === 401) {
    return null;
  }
  
  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }
  
  return res.json();
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["auth", "user"],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 0,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
  };
}
