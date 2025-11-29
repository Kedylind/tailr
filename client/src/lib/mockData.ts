export type Place = {
  id: string;
  name: string;
  type: 'restaurant' | 'bar' | 'gym' | 'cafe';
  coordinates: [number, number]; // [lat, lng]
  rating: number;
  price: '$$' | '$$$' | '$$$$';
  tags: string[];
  description: string;
  image: string;
  matchScore?: number; // For the "tailored for you" feature
};

export const PLACES: Place[] = [
  {
    id: '1',
    name: 'The Obsidian Room',
    type: 'bar',
    coordinates: [40.7238, -73.9946], // Soho
    rating: 4.8,
    price: '$$$',
    tags: ['Speakeasy', 'Cocktails', 'Jazz', 'Intimate'],
    description: 'Hidden behind a bookshelf, this dimly lit speakeasy offers the city’s most inventive cocktails.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: '2',
    name: 'Neon Noodle',
    type: 'restaurant',
    coordinates: [40.7150, -73.9843], // LES
    rating: 4.6,
    price: '$$',
    tags: ['Ramen', 'Late Night', 'Cyberpunk', 'Spicy'],
    description: 'Futuristic ramen bar serving spicy broth until 4am. A favorite for the post-club crowd.',
    image: 'https://images.unsplash.com/photo-1552607676-17f011630881?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: '3',
    name: 'Iron Temple',
    type: 'gym',
    coordinates: [40.7410, -74.0050], // Chelsea
    rating: 4.9,
    price: '$$$$',
    tags: ['Luxury', 'Weightlifting', 'Sauna', 'Private'],
    description: 'Exclusive members-only gym with black marble floors and state-of-the-art equipment.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: '4',
    name: 'Ether Café',
    type: 'cafe',
    coordinates: [40.7290, -73.9900], // East Village
    rating: 4.7,
    price: '$$',
    tags: ['Minimalist', 'Pour Over', 'Workspace', 'Quiet'],
    description: 'A stark white space serving single-origin beans. Perfect for deep work sessions.',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: '5',
    name: 'Skyline Lounge',
    type: 'bar',
    coordinates: [40.7484, -73.9857], // K-Town ish
    rating: 4.5,
    price: '$$$$',
    tags: ['Rooftop', 'Views', 'DJ', 'High Energy'],
    description: 'Panoramic views of the Empire State Building with bottle service and top-tier DJs.',
    image: 'https://images.unsplash.com/photo-1570554886111-e811ae309e44?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: '6',
    name: 'Verde Organic',
    type: 'restaurant',
    coordinates: [40.7359, -74.0010], // West Village
    rating: 4.8,
    price: '$$$',
    tags: ['Farm-to-Table', 'Vegan', 'Outdoor Seating', 'Romantic'],
    description: 'Seasonal plant-based dishes served in a lush, vine-covered courtyard.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
  },
];
