import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from './api';

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isLoggedIn: boolean;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const savedUserId = localStorage.getItem('tailr_user_id');
        
        if (savedUserId) {
          const res = await fetch(`/api/users/${savedUserId}`);
          if (res.ok) {
            const user = await res.json();
            setCurrentUser(user);
            setIsLoading(false);
            return;
          }
        }
        
        const res = await fetch('/api/users');
        if (res.ok) {
          const users = await res.json();
          if (users.length > 0) {
            const user = users[0];
            setCurrentUser(user);
            localStorage.setItem('tailr_user_id', user.id);
          }
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadUser();
  }, []);

  const handleSetCurrentUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('tailr_user_id', user.id);
    } else {
      localStorage.removeItem('tailr_user_id');
    }
  };

  return (
    <UserContext.Provider value={{ 
      currentUser, 
      setCurrentUser: handleSetCurrentUser,
      isLoggedIn: !!currentUser,
      isLoading
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useCurrentUser must be used within a UserProvider');
  }
  return context;
}
