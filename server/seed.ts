import { db, storage } from "./storage";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Create sample users
  const user1 = await storage.createUser({
    username: "sophie_eats",
    fullName: "Sophie Chen",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
  });

  const user2 = await storage.createUser({
    username: "alex_adventures",
    fullName: "Alex Rivera",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
  });

  const user3 = await storage.createUser({
    username: "jess_gym",
    fullName: "Jessica Wu",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
  });

  console.log("✓ Created users");

  // Create places
  const place1 = await storage.createPlace({
    name: 'The Obsidian Room',
    type: 'bar',
    latitude: 40.7238,
    longitude: -73.9946,
    rating: 4.8,
    price: '$$$',
    tags: ['Speakeasy', 'Cocktails', 'Jazz', 'Intimate'],
    description: 'Hidden behind a bookshelf, this dimly lit speakeasy offers the city\'s most inventive cocktails.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80'
  });

  const place2 = await storage.createPlace({
    name: 'Neon Noodle',
    type: 'restaurant',
    latitude: 40.7150,
    longitude: -73.9843,
    rating: 4.6,
    price: '$$',
    tags: ['Ramen', 'Late Night', 'Cyberpunk', 'Spicy'],
    description: 'Futuristic ramen bar serving spicy broth until 4am. A favorite for the post-club crowd.',
    image: 'https://images.unsplash.com/photo-1552607676-17f011630881?auto=format&fit=crop&w=800&q=80'
  });

  const place3 = await storage.createPlace({
    name: 'Iron Temple',
    type: 'gym',
    latitude: 40.7410,
    longitude: -74.0050,
    rating: 4.9,
    price: '$$$$',
    tags: ['Luxury', 'Weightlifting', 'Sauna', 'Private'],
    description: 'Exclusive members-only gym with black marble floors and state-of-the-art equipment.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'
  });

  const place4 = await storage.createPlace({
    name: 'Ether Café',
    type: 'cafe',
    latitude: 40.7290,
    longitude: -73.9900,
    rating: 4.7,
    price: '$$',
    tags: ['Minimalist', 'Pour Over', 'Workspace', 'Quiet'],
    description: 'A stark white space serving single-origin beans. Perfect for deep work sessions.',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'
  });

  const place5 = await storage.createPlace({
    name: 'Skyline Lounge',
    type: 'bar',
    latitude: 40.7484,
    longitude: -73.9857,
    rating: 4.5,
    price: '$$$$',
    tags: ['Rooftop', 'Views', 'DJ', 'High Energy'],
    description: 'Panoramic views of the Empire State Building with bottle service and top-tier DJs.',
    image: 'https://images.unsplash.com/photo-1570554886111-e811ae309e44?auto=format&fit=crop&w=800&q=80'
  });

  const place6 = await storage.createPlace({
    name: 'Verde Organic',
    type: 'restaurant',
    latitude: 40.7359,
    longitude: -74.0010,
    rating: 4.8,
    price: '$$$',
    tags: ['Farm-to-Table', 'Vegan', 'Outdoor Seating', 'Romantic'],
    description: 'Seasonal plant-based dishes served in a lush, vine-covered courtyard.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
  });

  console.log("✓ Created places");

  // Create some stories
  await storage.createStory({
    userId: user1.id,
    placeId: place4.id,
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80',
    caption: 'Morning brew at Ether Café ☕️ The light here is amazing.',
    location: 'Ether Café'
  });

  await storage.createStory({
    userId: user2.id,
    placeId: place1.id,
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
    caption: 'Found this hidden gem in Soho. @TheObsidianRoom',
    location: 'The Obsidian Room'
  });

  await storage.createStory({
    userId: user3.id,
    placeId: place3.id,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    caption: 'Grind never stops 💪 Iron Temple is the real deal.',
    location: 'Iron Temple'
  });

  console.log("✓ Created stories");

  // Create follower relationships
  await storage.followUser(user1.id, user2.id);
  await storage.followUser(user1.id, user3.id);
  await storage.followUser(user2.id, user1.id);

  console.log("✓ Created follower relationships");
  console.log("Seeding complete!");
  
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
