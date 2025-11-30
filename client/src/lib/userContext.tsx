import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from './api';

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isLoggedIn: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const DEMO_USER: User = {
  id: 'demo-user-001',
  username: 'demo_user',
  fullName: 'Demo User',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
  bio: 'Exploring the best spots in the city',
  favoriteVibes: ['speakeasy', 'rooftop', 'coffee'],
  followerCount: 128,
  followingCount: 89
};

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('tailr_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    } else {
      setCurrentUser(DEMO_USER);
      localStorage.setItem('tailr_user', JSON.stringify(DEMO_USER));
    }
  }, []);

  const handleSetCurrentUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('tailr_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('tailr_user');
    }
  };

  return (
    <UserContext.Provider value={{ 
      currentUser, 
      setCurrentUser: handleSetCurrentUser,
      isLoggedIn: !!currentUser 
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
