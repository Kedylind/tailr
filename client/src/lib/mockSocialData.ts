import latteStory from "@assets/generated_images/aesthetic_cafe_latte_art_story.png";
import barStory from "@assets/generated_images/rooftop_bar_cocktail_at_sunset.png";
import gymStory from "@assets/generated_images/modern_gym_selfie_mirror_background.png";

export interface User {
  id: string;
  username: string;
  avatar: string;
  fullName: string;
  isFollowing: boolean;
}

export interface Story {
  id: string;
  userId: string;
  image: string;
  caption: string;
  location: string;
  timestamp: string;
  likes: number;
}

export const MOCK_USERS: User[] = [
  {
    id: '1',
    username: 'sophie_eats',
    fullName: 'Sophie Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    isFollowing: true
  },
  {
    id: '2',
    username: 'alex_adventures',
    fullName: 'Alex Rivera',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    isFollowing: true
  },
  {
    id: '3',
    username: 'jess_gym',
    fullName: 'Jessica Wu',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    isFollowing: false
  },
  {
    id: '4',
    username: 'mike_coffee',
    fullName: 'Mike Ross',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isFollowing: false
  }
];

export const MOCK_STORIES: Story[] = [
  {
    id: '101',
    userId: '1',
    image: latteStory,
    caption: 'Morning brew at Ether Café ☕️ The light here is amazing.',
    location: 'Ether Café',
    timestamp: '2h ago',
    likes: 42
  },
  {
    id: '102',
    userId: '2',
    image: barStory,
    caption: 'Found this hidden gem in Soho. @TheObsidianRoom',
    location: 'The Obsidian Room',
    timestamp: '5h ago',
    likes: 89
  },
  {
    id: '103',
    userId: '3',
    image: gymStory,
    caption: 'Grind never stops 💪 Iron Temple is the real deal.',
    location: 'Iron Temple',
    timestamp: '12h ago',
    likes: 156
  }
];
