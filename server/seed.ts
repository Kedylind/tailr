import { db, storage } from "./storage";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Create 10 sample users
  const user1 = await storage.createUser({
    username: "sophie_eats",
    fullName: "Sophie Chen",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    bio: "NYC foodie | Coffee addict | Always hunting for the next best bite"
  });

  const user2 = await storage.createUser({
    username: "alex_adventures",
    fullName: "Alex Rivera",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    bio: "Urban explorer | Cocktail enthusiast | Finding hidden gems since '19"
  });

  const user3 = await storage.createUser({
    username: "jess_gym",
    fullName: "Jessica Wu",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    bio: "Fitness lover | Wellness advocate | Morning workout crew"
  });

  const user4 = await storage.createUser({
    username: "marcus_nyc",
    fullName: "Marcus Johnson",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    bio: "Jazz nights & rooftop views | Manhattan native"
  });

  const user5 = await storage.createUser({
    username: "emma_taste",
    fullName: "Emma Thompson",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
    bio: "Wine connoisseur | Restaurant reviewer | Brooklyn based"
  });

  const user6 = await storage.createUser({
    username: "david_dines",
    fullName: "David Kim",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    bio: "Chef by day, explorer by night | Soho foodie"
  });

  const user7 = await storage.createUser({
    username: "olivia_vibes",
    fullName: "Olivia Martinez",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
    bio: "Nightlife curator | Event planner | Living for the city"
  });

  const user8 = await storage.createUser({
    username: "james_spots",
    fullName: "James Wilson",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=150&q=80",
    bio: "Brunch enthusiast | Coffee snob | Williamsburg local"
  });

  const user9 = await storage.createUser({
    username: "mia_finds",
    fullName: "Mia Anderson",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    bio: "Vintage shopper | Art lover | Lower East Side explorer"
  });

  const user10 = await storage.createUser({
    username: "noah_discovers",
    fullName: "Noah Garcia",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    bio: "Speakeasy hunter | Cocktail maker | Night owl"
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

  const place7 = await storage.createPlace({
    name: 'Moonlight Jazz Club',
    type: 'bar',
    latitude: 40.7308,
    longitude: -73.9973,
    rating: 4.9,
    price: '$$$',
    tags: ['Jazz', 'Live Music', 'Intimate', 'Classic'],
    description: 'Intimate jazz club featuring legendary performers in a 1920s setting.',
    image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?auto=format&fit=crop&w=800&q=80'
  });

  const place8 = await storage.createPlace({
    name: 'Sunrise Bakery',
    type: 'cafe',
    latitude: 40.7195,
    longitude: -73.9950,
    rating: 4.7,
    price: '$',
    tags: ['Pastries', 'Coffee', 'Cozy', 'Morning'],
    description: 'Artisan bakery with the city\'s best croissants and fresh-brewed coffee.',
    image: 'https://images.unsplash.com/photo-1517433670267-30f41c19f7ad?auto=format&fit=crop&w=800&q=80'
  });

  const place9 = await storage.createPlace({
    name: 'The Wine Cellar',
    type: 'bar',
    latitude: 40.7265,
    longitude: -73.9890,
    rating: 4.6,
    price: '$$$',
    tags: ['Wine', 'Romantic', 'Tasting', 'Upscale'],
    description: 'Underground wine bar with over 500 labels from around the world.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80'
  });

  const place10 = await storage.createPlace({
    name: 'Urban Fitness',
    type: 'gym',
    latitude: 40.7320,
    longitude: -73.9880,
    rating: 4.5,
    price: '$$',
    tags: ['HIIT', 'Community', 'Classes', 'Modern'],
    description: 'Community-focused fitness studio with energetic group classes.',
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80'
  });

  console.log("✓ Created places");

  // Create 10 posts from different users
  await storage.createPost({
    userId: user1.id,
    placeId: place4.id,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    caption: 'Starting my morning right at Ether Café ☕ This pour over is absolutely divine. The minimalist vibes here are everything.',
    vibeTags: ['Cozy', 'Coffee', 'Morning']
  });

  await storage.createPost({
    userId: user2.id,
    placeId: place1.id,
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    caption: 'Finally found The Obsidian Room after searching for months. The password? Worth every second of the hunt. 🥃',
    vibeTags: ['Speakeasy', 'Cocktails', 'Hidden']
  });

  await storage.createPost({
    userId: user3.id,
    placeId: place3.id,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    caption: 'Iron Temple hits different at 6am. Nothing beats that morning pump 💪 Who else is part of the 5am club?',
    vibeTags: ['Fitness', 'Luxury', 'Morning']
  });

  await storage.createPost({
    userId: user4.id,
    placeId: place7.id,
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80',
    caption: 'Moonlight Jazz Club never disappoints. Live saxophone and vintage vibes on a Tuesday night 🎷',
    vibeTags: ['Jazz', 'Live Music', 'Night']
  });

  await storage.createPost({
    userId: user5.id,
    placeId: place9.id,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
    caption: 'Wine tasting at The Wine Cellar. Found a 2015 Barolo that changed my life. This place is a hidden treasure 🍷',
    vibeTags: ['Wine', 'Romantic', 'Upscale']
  });

  await storage.createPost({
    userId: user6.id,
    placeId: place2.id,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    caption: 'Neon Noodle at 2am is a whole different experience. The spicy tonkotsu hits harder after midnight 🍜',
    vibeTags: ['Late Night', 'Ramen', 'Spicy']
  });

  await storage.createPost({
    userId: user7.id,
    placeId: place5.id,
    image: 'https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?auto=format&fit=crop&w=800&q=80',
    caption: 'Skyline Lounge views never get old. The city lights + good company = perfect Friday night ✨',
    vibeTags: ['Rooftop', 'Views', 'Nightlife']
  });

  await storage.createPost({
    userId: user8.id,
    placeId: place8.id,
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
    caption: 'Sunrise Bakery croissants are life-changing. Golden, flaky, and absolutely worth the line 🥐',
    vibeTags: ['Brunch', 'Coffee', 'Cozy']
  });

  await storage.createPost({
    userId: user9.id,
    placeId: place6.id,
    image: 'https://images.unsplash.com/photo-1540914124281-342587941389?auto=format&fit=crop&w=800&q=80',
    caption: 'Verde Organic is my happy place. Farm-fresh everything in the most beautiful courtyard 🌿',
    vibeTags: ['Vegan', 'Organic', 'Romantic']
  });

  await storage.createPost({
    userId: user10.id,
    placeId: place1.id,
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&q=80',
    caption: 'The bartender at Obsidian Room just invented a drink for me on the spot. Called it the Midnight Secret 🖤',
    vibeTags: ['Cocktails', 'Speakeasy', 'Intimate']
  });

  console.log("✓ Created posts");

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

  // Create follower relationships (everyone follows user1 - Sophie)
  await storage.followUser(user2.id, user1.id);
  await storage.followUser(user3.id, user1.id);
  await storage.followUser(user4.id, user1.id);
  await storage.followUser(user5.id, user1.id);
  await storage.followUser(user6.id, user1.id);
  await storage.followUser(user7.id, user1.id);
  await storage.followUser(user8.id, user1.id);
  await storage.followUser(user9.id, user1.id);
  await storage.followUser(user10.id, user1.id);
  
  // User1 follows some users back
  await storage.followUser(user1.id, user2.id);
  await storage.followUser(user1.id, user3.id);
  await storage.followUser(user1.id, user4.id);
  await storage.followUser(user1.id, user5.id);

  console.log("✓ Created follower relationships");
  console.log("Seeding complete!");
  
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
