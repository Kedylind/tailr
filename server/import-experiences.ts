import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const experiencesPlaces = [
  // Festivals (recurring/venue-based)
  {
    name: "Governors Ball Music Festival",
    type: "festival",
    city: "nyc",
    latitude: 40.7590,
    longitude: -73.8403,
    rating: 4.5,
    price: "$$$",
    tags: ["Festival", "Music", "Queens", "Outdoor", "Annual", "Multi-Day"],
    description: "NYC's premier outdoor music festival at Citi Field, bringing top headliners and emerging acts across multiple stages each June.",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (June), gates open 12pm",
  },
  {
    name: "SummerStage Central Park",
    type: "festival",
    city: "nyc",
    latitude: 40.7750,
    longitude: -73.9720,
    rating: 4.7,
    price: "Free",
    tags: ["Festival", "Free", "Central Park", "Music", "Dance", "Summer"],
    description: "NYC's beloved summer concert series in Central Park — dozens of free outdoor performances spanning music, dance, and spoken word.",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (June–September), event dependent",
  },
  {
    name: "BAM Film Festival",
    type: "festival",
    city: "nyc",
    latitude: 40.6862,
    longitude: -73.9779,
    rating: 4.6,
    price: "$$",
    tags: ["Festival", "Film", "Brooklyn", "Arthouse", "Annual"],
    description: "Brooklyn Academy of Music's annual film festival showcasing cutting-edge international and independent cinema across multiple venues.",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (October), showtimes vary",
  },

  // Pop-up Events
  {
    name: "Artists & Fleas Chelsea",
    type: "popup_event",
    city: "nyc",
    latitude: 40.7476,
    longitude: -74.0034,
    rating: 4.4,
    price: "$",
    tags: ["Pop-up", "Market", "Chelsea", "Artists", "Crafts", "Weekend"],
    description: "Chelsea's beloved weekend creative market with local artists, makers, and curators selling art, clothing, jewelry, and vintage finds.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    hours: "Sat–Sun 10am–7pm",
  },
  {
    name: "Spring Studios",
    type: "popup_event",
    city: "nyc",
    latitude: 40.7162,
    longitude: -74.0096,
    rating: 4.4,
    price: "$$$",
    tags: ["Pop-up", "Events", "TriBeCa", "Fashion Week", "Launches"],
    description: "TriBeCa's premier creative event space hosting major pop-up events, fashion shows, brand activations, and cultural moments.",
    image: "https://images.unsplash.com/photo-1524638431109-93d95c968f03?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },

  // Workshops & Classes
  {
    name: "The Brooklyn Kitchen",
    type: "class_workshop",
    city: "nyc",
    latitude: 40.7147,
    longitude: -73.9537,
    rating: 4.6,
    price: "$$",
    tags: ["Cooking Class", "Brooklyn", "Williamsburg", "Workshop", "Learn"],
    description: "Brooklyn's beloved culinary school offering hands-on cooking classes in everything from cheesemaking to butchery to pasta.",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80",
    hours: "Classes daily, times vary",
  },
  {
    name: "92NY",
    type: "class_workshop",
    city: "nyc",
    latitude: 40.7717,
    longitude: -73.9582,
    rating: 4.7,
    price: "$$",
    tags: ["Classes", "Upper East Side", "Cultural", "Lectures", "Community"],
    description: "NYC's extraordinary cultural institution offering hundreds of classes, lectures, and workshops in arts, language, and wellness.",
    image: "https://images.unsplash.com/photo-1524638431109-93d95c968f03?auto=format&fit=crop&w=800&q=80",
    hours: "Daily, program dependent",
  },
  {
    name: "Makeville Studio",
    type: "class_workshop",
    city: "nyc",
    latitude: 40.6824,
    longitude: -73.9783,
    rating: 4.5,
    price: "$$",
    tags: ["Workshop", "Woodworking", "Brooklyn", "Hands-On", "Making"],
    description: "Brooklyn's premier woodworking studio and community workspace offering classes from beginner furniture-making to advanced joinery.",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 9am–9pm, Sat–Sun 9am–6pm",
  },

  // Tours
  {
    name: "NYC Insider Tour",
    type: "tour",
    city: "nyc",
    latitude: 40.7128,
    longitude: -74.0060,
    rating: 4.7,
    price: "$$",
    tags: ["Tour", "Walking", "History", "Lower Manhattan", "Neighborhood"],
    description: "Expert-led walking tours of NYC's most fascinating neighborhoods, from the hidden alleys of TriBeCa to the history of the Lower East Side.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Daily, departure times vary",
  },
  {
    name: "Bike the Big Apple",
    type: "tour",
    city: "nyc",
    latitude: 40.7484,
    longitude: -73.9967,
    rating: 4.6,
    price: "$$",
    tags: ["Tour", "Bike", "Midtown", "Central Park", "Brooklyn Bridge"],
    description: "Guided bicycle tours through NYC's most iconic routes — Central Park, the Brooklyn Bridge, and the hidden greenways of Manhattan.",
    image: "https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 9am & 2pm",
  },
  {
    name: "Artechouse NYC",
    type: "tour",
    city: "nyc",
    latitude: 40.7484,
    longitude: -74.0048,
    rating: 4.6,
    price: "$$",
    tags: ["Immersive Art", "Technology", "Chelsea", "Guided", "Interactive"],
    description: "Chelsea's pioneering immersive art space where guided technology-driven exhibitions transform perception and invite exploration.",
    image: "https://images.unsplash.com/photo-1524638431109-93d95c968f03?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 10am–9pm, Fri–Sun 10am–10pm",
  },

  // Tasting Events
  {
    name: "Astor Center",
    type: "tasting_event",
    city: "nyc",
    latitude: 40.7284,
    longitude: -73.9938,
    rating: 4.5,
    price: "$$",
    tags: ["Wine Tasting", "Spirits", "NoHo", "Education", "Events"],
    description: "Astor Wines' culinary education center hosting wine tastings, spirits classes, and food pairing events in a beautiful downtown space.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    hours: "Events weekly, times vary",
  },
  {
    name: "Fleisher's Butchery",
    type: "tasting_event",
    city: "nyc",
    latitude: 40.6873,
    longitude: -73.9748,
    rating: 4.6,
    price: "$$$",
    tags: ["Food", "Butchery Class", "Brooklyn", "Park Slope", "Farm-to-Table"],
    description: "Park Slope's acclaimed whole-animal butcher shop hosting intimate butchery workshops and farm-to-table dinner events.",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80",
    hours: "Tue–Sun 10am–7pm, events vary",
  },

  // Seasonal Events
  {
    name: "Bryant Park Winter Village",
    type: "seasonal_event",
    city: "nyc",
    latitude: 40.7537,
    longitude: -73.9840,
    rating: 4.6,
    price: "Free",
    tags: ["Seasonal", "Winter", "Ice Skating", "Midtown", "Holiday", "Market"],
    description: "NYC's magical winter wonderland in Midtown with free ice skating, holiday market vendors, and festive programming every year.",
    image: "https://images.unsplash.com/photo-1511185307590-3c29c11275ca?auto=format&fit=crop&w=800&q=80",
    hours: "Nov–Jan, Daily 8am–10pm",
  },
  {
    name: "Cherry Blossom Festival (Sakura Matsuri)",
    type: "seasonal_event",
    city: "nyc",
    latitude: 40.6678,
    longitude: -73.9623,
    rating: 4.7,
    price: "$$",
    tags: ["Seasonal", "Spring", "Brooklyn Botanic Garden", "Japanese", "Flowers"],
    description: "Brooklyn Botanic Garden's breathtaking annual cherry blossom festival with Japanese cultural performances and over 200 blooming trees.",
    image: "https://images.unsplash.com/photo-1490750967868-88df5691cc0e?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (late April), Tue–Sun 10am–6pm",
  },

  // Sports Events
  {
    name: "Yankee Stadium",
    type: "sports_event",
    city: "nyc",
    latitude: 40.8296,
    longitude: -73.9262,
    rating: 4.7,
    price: "$$",
    tags: ["Baseball", "Bronx", "Yankees", "Sports", "Stadium"],
    description: "The House That Ruth Built's modern successor — catching a Yankees game is a quintessential New York experience.",
    image: "https://images.unsplash.com/photo-1566032485892-6abc8a0f0e2c?auto=format&fit=crop&w=800&q=80",
    hours: "Game dependent (Apr–Oct)",
  },
  {
    name: "Barclays Center",
    type: "sports_event",
    city: "nyc",
    latitude: 40.6826,
    longitude: -73.9754,
    rating: 4.5,
    price: "$$",
    tags: ["Sports", "Concert", "Brooklyn", "Nets", "Arena"],
    description: "Brooklyn's iconic arena hosting Nets basketball, boxing, hockey, and major concerts with a sleek, fan-forward design.",
    image: "https://images.unsplash.com/photo-1566032485892-6abc8a0f0e2c?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Tennis at USTA Billie Jean King",
    type: "sports_event",
    city: "nyc",
    latitude: 40.7517,
    longitude: -73.8462,
    rating: 4.6,
    price: "$$",
    tags: ["Tennis", "Queens", "US Open", "Sports", "World-Class"],
    description: "Home of the US Open — the world's greatest tennis facility in Flushing Meadows, with year-round events and tournaments.",
    image: "https://images.unsplash.com/photo-1585821569331-f071db2abd8d?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },

  // Outdoor Activities
  {
    name: "Central Park Conservancy",
    type: "outdoor_activity",
    city: "nyc",
    latitude: 40.7851,
    longitude: -73.9683,
    rating: 4.9,
    price: "Free",
    tags: ["Outdoor", "Park", "Walking", "Running", "Biking", "Iconic"],
    description: "843 acres of urban paradise — running, cycling, birdwatching, paddleboat rentals, and concerts in the heart of Manhattan.",
    image: "https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6am–1am",
  },
  {
    name: "Prospect Park",
    type: "outdoor_activity",
    city: "nyc",
    latitude: 40.6602,
    longitude: -73.9690,
    rating: 4.8,
    price: "Free",
    tags: ["Outdoor", "Park", "Brooklyn", "Biking", "Audubon Center", "Picnic"],
    description: "Brooklyn's beloved 585-acre park designed by Olmsted and Vaux — running trails, a lake, forest walks, and the Audubon Center.",
    image: "https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 5am–1am",
  },
  {
    name: "Kayaking at Red Hook",
    type: "outdoor_activity",
    city: "nyc",
    latitude: 40.6756,
    longitude: -74.0145,
    rating: 4.5,
    price: "Free",
    tags: ["Kayaking", "Brooklyn", "Waterfront", "Red Hook", "Outdoor", "Harbor"],
    description: "Free public kayaking on the New York Harbor from Red Hook — one of the city's great summer outdoor adventures.",
    image: "https://images.unsplash.com/photo-1571156425562-12341e7c9aae?auto=format&fit=crop&w=800&q=80",
    hours: "Free sessions Jun–Oct, Sat–Sun 10am–3pm",
  },

  // Art Fairs
  {
    name: "Armory Show",
    type: "art_fair",
    city: "nyc",
    latitude: 40.7574,
    longitude: -74.0020,
    rating: 4.6,
    price: "$$$",
    tags: ["Art Fair", "Contemporary", "Hudson Yards", "International", "Galleries"],
    description: "NYC's preeminent contemporary art fair, held annually at the Javits Center with hundreds of international galleries.",
    image: "https://images.unsplash.com/photo-1594069165628-7c876f7a4b96?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (September), daily 11am–8pm",
  },
  {
    name: "NADA New York",
    type: "art_fair",
    city: "nyc",
    latitude: 40.7505,
    longitude: -73.9936,
    rating: 4.4,
    price: "$$",
    tags: ["Art Fair", "Emerging Art", "Midtown", "Independent", "Contemporary"],
    description: "New Art Dealers Alliance's energetic annual fair championing emerging artists and independent galleries from around the world.",
    image: "https://images.unsplash.com/photo-1594069165628-7c876f7a4b96?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (May), daily 11am–7pm",
  },
  {
    name: "Independent Art Fair",
    type: "art_fair",
    city: "nyc",
    latitude: 40.7300,
    longitude: -74.0022,
    rating: 4.5,
    price: "$$",
    tags: ["Art Fair", "Chelsea", "Boutique", "Curated", "Contemporary"],
    description: "Chelsea's intimate and critically respected art fair presenting innovative gallery programs in an editorial, non-commercial format.",
    image: "https://images.unsplash.com/photo-1561059488-916d69792237?auto=format&fit=crop&w=800&q=80",
    hours: "Annual (March), daily 11am–7pm",
  },
];

async function importExperiences() {
  console.log("Starting experiences & events import...");
  let inserted = 0;
  let skipped = 0;

  for (const place of experiencesPlaces) {
    const existing = await db
      .select()
      .from(places)
      .where(eq(places.name, place.name))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  SKIP (already exists): ${place.name}`);
      skipped++;
      continue;
    }

    await storage.createPlace(place);
    console.log(`  INSERTED: ${place.name} [${place.type}]`);
    inserted++;
  }

  console.log(`\nDone. ${inserted} inserted, ${skipped} skipped.`);
  process.exit(0);
}

importExperiences().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
