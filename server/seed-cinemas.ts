import { db, storage } from "./storage";
import { sql } from "drizzle-orm";

const cinemas = [
  // Historic & Landmark Cinemas (10)
  {
    name: "Film Forum",
    type: "cinema",
    latitude: 40.7277,
    longitude: -74.0003,
    rating: 4.8,
    price: "$$",
    tags: ["historic", "landmark", "classic", "nonprofit", "retrospectives", "arthouse", "cinema", "film"],
    description: "Nonprofit cinema dedicated to independent films, classics, and retrospectives with historic programming importance.",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
    hours: "Daily screenings from morning to late evening",
    city: "nyc"
  },
  {
    name: "IFC Center",
    type: "cinema",
    latitude: 40.7330,
    longitude: -73.9996,
    rating: 4.7,
    price: "$$",
    tags: ["historic", "landmark", "classic", "indie", "documentary", "midnight", "cinema", "film"],
    description: "Landmark indie cinema built within the historic Waverly Theater, known for curated programming.",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
    hours: "New indie releases and repertory screenings daily",
    city: "nyc"
  },
  {
    name: "Paris Theater",
    type: "cinema",
    latitude: 40.7649,
    longitude: -73.9727,
    rating: 4.9,
    price: "$$$",
    tags: ["historic", "landmark", "classic", "single_screen", "4k", "premiere", "cinema", "film"],
    description: "New York's longest-running single-screen cinema, restored by Netflix to host exclusive runs and premieres.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800",
    hours: "Exclusive new film runs",
    city: "nyc"
  },
  {
    name: "Village East by Angelika",
    type: "cinema",
    latitude: 40.7285,
    longitude: -73.9867,
    rating: 4.6,
    price: "$$",
    tags: ["historic", "landmark", "classic", "moorish", "indie", "specialty", "cinema", "film"],
    description: "Historic Moorish Revival theater with landmark auditorium and indie film programming.",
    image: "https://images.unsplash.com/photo-1595769816263-9b910be24d5f?w=800",
    hours: "Daily screenings across multiple rooms",
    city: "nyc"
  },
  {
    name: "Quad Cinema",
    type: "cinema",
    latitude: 40.7369,
    longitude: -73.9977,
    rating: 4.7,
    price: "$$",
    tags: ["historic", "landmark", "classic", "multiplex", "repertory", "foreign", "cinema", "film"],
    description: "One of NYC's first multiplexes, restored with cutting-edge projection and curated selections.",
    image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Alamo Drafthouse Downtown Brooklyn",
    type: "cinema",
    latitude: 40.6922,
    longitude: -73.9855,
    rating: 4.6,
    price: "$$$",
    tags: ["historic", "landmark", "4k", "dine_in", "specialty", "curated", "cinema", "film"],
    description: "Cinema built into a historic base building with signature Alamo curated programming.",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800",
    hours: "Daily screenings from midday to late",
    city: "nyc"
  },
  {
    name: "Kew Gardens Cinemas",
    type: "cinema",
    latitude: 40.7051,
    longitude: -73.8306,
    rating: 4.4,
    price: "$",
    tags: ["historic", "landmark", "classic", "neighborhood", "arthouse", "cinema", "film"],
    description: "Historic neighborhood cinema operating continuously since the 1930s.",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800",
    hours: "Daily showings",
    city: "nyc"
  },
  {
    name: "Stuart Cinema & Café",
    type: "cinema",
    latitude: 40.7297,
    longitude: -73.9573,
    rating: 4.3,
    price: "$",
    tags: ["historic", "landmark", "community", "indie", "cafe", "cinema", "film"],
    description: "Community-run cinema reviving film culture in a historic industrial building.",
    image: "https://images.unsplash.com/photo-1524712245354-2c4e5e7121c0?w=800",
    hours: "Limited weekly shows",
    city: "nyc"
  },
  {
    name: "Roxy Cinema",
    type: "cinema",
    latitude: 40.7203,
    longitude: -74.0072,
    rating: 4.7,
    price: "$$$",
    tags: ["historic", "landmark", "classic", "boutique", "35mm", "16mm", "hotel", "cinema", "film"],
    description: "Boutique cinema inside Roxy Hotel showcasing classic and art films.",
    image: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Cobble Hill Cinemas",
    type: "cinema",
    latitude: 40.6858,
    longitude: -73.9954,
    rating: 4.3,
    price: "$",
    tags: ["historic", "landmark", "classic", "neighborhood", "affordable", "cinema", "film"],
    description: "Neighborhood landmark cinema known for affordable pricing and classic charm.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },

  // Independent & Arthouse Cinemas (10)
  {
    name: "Angelika Film Center",
    type: "cinema",
    latitude: 40.7252,
    longitude: -73.9956,
    rating: 4.7,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "foreign", "documentary", "cinema", "film"],
    description: "One of NYC's premier arthouse cinemas known for indie and foreign films.",
    image: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Metrograph",
    type: "cinema",
    latitude: 40.7147,
    longitude: -73.9892,
    rating: 4.8,
    price: "$$$",
    tags: ["arthouse", "indie", "independent", "auteur", "35mm", "curated", "cinema", "film"],
    description: "Curated arthouse cinema emphasizing auteur films and special retrospectives.",
    image: "https://images.unsplash.com/photo-1460881680093-7c8e1e0d0e3d?w=800",
    hours: "Daily curated programs",
    city: "nyc"
  },
  {
    name: "Nitehawk Cinema Williamsburg",
    type: "cinema",
    latitude: 40.7126,
    longitude: -73.9629,
    rating: 4.6,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "dine_in", "cult", "classics", "cinema", "film"],
    description: "Dine-in arthouse cinema known for themed screenings and cult classics.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Nitehawk Cinema Prospect Park",
    type: "cinema",
    latitude: 40.6597,
    longitude: -73.9804,
    rating: 4.6,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "dine_in", "brunch", "cult", "cinema", "film"],
    description: "Arthouse cinema with dine-in service and adventurous programming.",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "SVA Theatre",
    type: "cinema",
    latitude: 40.7449,
    longitude: -73.9962,
    rating: 4.4,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "festival", "premiere", "student", "cinema", "film"],
    description: "Art-school cinema hosting festivals, indie premieres, and Q&A events.",
    image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800",
    hours: "Event-based",
    city: "nyc"
  },
  {
    name: "Spectacle Theater",
    type: "cinema",
    latitude: 40.7101,
    longitude: -73.9605,
    rating: 4.5,
    price: "$",
    tags: ["arthouse", "indie", "independent", "experimental", "avant_garde", "microcinema", "cinema", "film"],
    description: "Volunteer-run microcinema screening obscure, international, and avant-garde films.",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800",
    hours: "Daily micro-screenings",
    city: "nyc"
  },
  {
    name: "Museum of the Moving Image Cinema",
    type: "cinema",
    latitude: 40.7564,
    longitude: -73.9233,
    rating: 4.7,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "museum", "retrospectives", "curated", "cinema", "film"],
    description: "Museum cinema known for curated screenings, retrospectives, and festivals.",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800",
    hours: "Curated schedule",
    city: "nyc"
  },
  {
    name: "Japan Society Cinema",
    type: "cinema",
    latitude: 40.7540,
    longitude: -73.9672,
    rating: 4.6,
    price: "$$",
    tags: ["arthouse", "indie", "independent", "foreign", "japanese", "festival", "cultural", "cinema", "film"],
    description: "Cultural institution specializing in Japanese cinema and festivals.",
    image: "https://images.unsplash.com/photo-1524712245354-2c4e5e7121c0?w=800",
    hours: "Event-based",
    city: "nyc"
  },
  {
    name: "Anthology Film Archives",
    type: "cinema",
    latitude: 40.7264,
    longitude: -73.9896,
    rating: 4.8,
    price: "$",
    tags: ["arthouse", "indie", "independent", "experimental", "archival", "avant_garde", "cinema", "film"],
    description: "Legendary avant-garde film institution preserving experimental cinema.",
    image: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800",
    hours: "Daily curated screenings",
    city: "nyc"
  },
  {
    name: "Museum of Modern Art Film",
    type: "cinema",
    latitude: 40.7614,
    longitude: -73.9776,
    rating: 4.9,
    price: "$$$",
    tags: ["arthouse", "indie", "independent", "museum", "archival", "classic", "restoration", "cinema", "film"],
    description: "World-renowned film museum presenting retrospectives, restorations, and experimental works.",
    image: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800",
    hours: "Daily curated programs",
    city: "nyc"
  },

  // Luxury & Premium Cinemas (7)
  {
    name: "Regal Essex Crossing",
    type: "cinema",
    latitude: 40.7185,
    longitude: -73.9873,
    rating: 4.5,
    price: "$$$",
    tags: ["luxury", "premium", "4dx", "rpx", "recliner", "blockbuster", "cinema", "film"],
    description: "Premium cinema with recliners, 4DX, and luxury seating.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "AMC Lincoln Square 13",
    type: "cinema",
    latitude: 40.7749,
    longitude: -73.9826,
    rating: 4.7,
    price: "$$$",
    tags: ["luxury", "premium", "imax", "dolby", "flagship", "blockbuster", "cinema", "film"],
    description: "One of NYC's premier IMAX cinemas with massive screen formats.",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Alamo Drafthouse Lower Manhattan",
    type: "cinema",
    latitude: 40.7085,
    longitude: -74.0111,
    rating: 4.6,
    price: "$$$",
    tags: ["luxury", "premium", "4k", "dine_in", "specialty", "brunch", "cinema", "film"],
    description: "Dine-in cinema offering premium seating and themed screenings.",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "iPic Fulton Market",
    type: "cinema",
    latitude: 40.7063,
    longitude: -74.0035,
    rating: 4.8,
    price: "$$$$",
    tags: ["luxury", "premium", "pods", "dine_in", "gourmet", "upscale", "cinema", "film"],
    description: "High-end dine-in cinema with pod seating and luxury amenities.",
    image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Look Dine-In Cinemas",
    type: "cinema",
    latitude: 40.8006,
    longitude: -73.9566,
    rating: 4.4,
    price: "$$$",
    tags: ["luxury", "premium", "dine_in", "modern", "upscale", "cinema", "film"],
    description: "Premium dine-in cinema offering a modern luxury movie experience.",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Regal Battery Park",
    type: "cinema",
    latitude: 40.7147,
    longitude: -74.0165,
    rating: 4.5,
    price: "$$$",
    tags: ["luxury", "premium", "rpx", "recliner", "waterfront", "blockbuster", "cinema", "film"],
    description: "Premium waterfront cinema offering luxury seating and special formats.",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "CMX CinéBistro",
    type: "cinema",
    latitude: 40.7627,
    longitude: -73.9607,
    rating: 4.7,
    price: "$$$$",
    tags: ["luxury", "premium", "dine_in", "gourmet", "upscale", "adults", "cinema", "film"],
    description: "Upscale dine-in cinema with luxurious seating and gourmet food.",
    image: "https://images.unsplash.com/photo-1524712245354-2c4e5e7121c0?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },

  // Major Multiplex Cinemas (3)
  {
    name: "AMC Empire 25",
    type: "cinema",
    latitude: 40.7564,
    longitude: -73.9889,
    rating: 4.3,
    price: "$$",
    tags: ["multiplex", "mainstream", "blockbuster", "imax", "dolby", "3d", "times_square", "cinema", "film"],
    description: "One of NYC's largest multiplexes with IMAX, Dolby, and RealD 3D.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Regal Union Square",
    type: "cinema",
    latitude: 40.7358,
    longitude: -73.9918,
    rating: 4.2,
    price: "$$",
    tags: ["multiplex", "mainstream", "blockbuster", "rpx", "stadium", "cinema", "film"],
    description: "Major multiplex offering stadium seating and frequent blockbuster releases.",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
    hours: "Daily screenings",
    city: "nyc"
  },
  {
    name: "Regal E-Walk 4DX & RPX",
    type: "cinema",
    latitude: 40.7571,
    longitude: -73.9876,
    rating: 4.4,
    price: "$$$",
    tags: ["multiplex", "mainstream", "blockbuster", "4dx", "rpx", "3d", "times_square", "cinema", "film"],
    description: "Multiplex specializing in premium formats including 4DX motion-enhanced screenings.",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
    hours: "Daily screenings",
    city: "nyc"
  }
];

async function seedCinemas() {
  console.log("Seeding Cinemas...");
  
  for (const cinema of cinemas) {
    try {
      await storage.createPlace(cinema);
      console.log(`✓ Created: ${cinema.name}`);
    } catch (error: any) {
      if (error.message?.includes('duplicate') || error.code === '23505') {
        console.log(`⚠ Already exists: ${cinema.name}`);
      } else {
        console.error(`✗ Failed to create ${cinema.name}:`, error.message);
      }
    }
  }
  
  console.log("Cinemas seeding complete!");
  process.exit(0);
}

seedCinemas().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
