import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/schema";

function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem("tailr_user");
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    localStorage.removeItem("tailr_user");
  }
  return null;
}

async function fetchCurrentUser(): Promise<User | null> {
  const storedUser = getStoredUser();
  if (storedUser) {
    return storedUser;
  }
  
  const res = await fetch("/api/auth/user", {
    credentials: "include",
  });
  
  if (res.status === 401) {
    return null;
  }
  
  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }
  
  const user = await res.json();
  localStorage.setItem("tailr_user", JSON.stringify(user));
  return user;
}

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["auth", "user"],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 0,
    initialData: getStoredUser,
  });

  const logout = async () => {
    localStorage.removeItem("tailr_user");
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    queryClient.invalidateQueries({ queryKey: ["auth"] });
    window.location.href = "/";
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    logout,
  };
}
