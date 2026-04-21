import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const parksPlaces = [
  // Speakeasies
  {
    name: "Please Don't Tell (PDT)",
    type: "speakeasy",
    city: "nyc",
    latitude: 40.7262,
    longitude: -73.9845,
    rating: 4.8,
    price: "$$$",
    tags: ["Speakeasy", "Secret Bar", "East Village", "Phone Booth", "Craft Cocktails"],
    description: "Enter through a phone booth inside Crif Dogs — NYC's most famous speakeasy with extraordinary craft cocktails.",
    image: "https://images.unsplash.com/photo-1574096079513-d8259312b785?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6pm–2am (reservations required)",
  },
  {
    name: "Attaboy",
    type: "speakeasy",
    city: "nyc",
    latitude: 40.7196,
    longitude: -73.9879,
    rating: 4.8,
    price: "$$$",
    tags: ["Speakeasy", "No Menu", "LES", "Craft Cocktails", "Expert Bartenders"],
    description: "A no-sign, no-menu LES bar where world-class bartenders craft bespoke cocktails based on your exact preferences.",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6pm–4am (walk-in only)",
  },
  {
    name: "Employees Only",
    type: "speakeasy",
    city: "nyc",
    latitude: 40.7342,
    longitude: -74.0025,
    rating: 4.7,
    price: "$$$",
    tags: ["Speakeasy", "West Village", "Art Deco", "Craft Cocktails", "Late Night"],
    description: "A gorgeous West Village speakeasy with a psychic in the vestibule, extraordinary cocktails, and a late-night kitchen.",
    image: "https://images.unsplash.com/photo-1574096079513-d8259312b785?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6pm–4am",
  },
  {
    name: "Angel's Share",
    type: "speakeasy",
    city: "nyc",
    latitude: 40.7280,
    longitude: -73.9894,
    rating: 4.6,
    price: "$$$",
    tags: ["Speakeasy", "Japanese", "East Village", "Intimate", "Craft Cocktails"],
    description: "A hidden Japanese cocktail bar above a restaurant in the East Village — strict rules, exquisite drinks, serene atmosphere.",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6pm–1am",
  },
  {
    name: "Death & Company",
    type: "speakeasy",
    city: "nyc",
    latitude: 40.7258,
    longitude: -73.9841,
    rating: 4.8,
    price: "$$$",
    tags: ["Speakeasy", "East Village", "Craft Cocktails", "Dark", "Intimate"],
    description: "The East Village bar that helped define the modern craft cocktail movement — dark, intimate, and perpetually excellent.",
    image: "https://images.unsplash.com/photo-1574096079513-d8259312b785?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6pm–1am",
  },

  // Pocket Parks
  {
    name: "Paley Park",
    type: "pocket_park",
    city: "nyc",
    latitude: 40.7611,
    longitude: -73.9721,
    rating: 4.7,
    price: "Free",
    tags: ["Pocket Park", "Midtown", "Waterfall", "Peaceful", "Oasis"],
    description: "A beloved Midtown pocket park with a cascading waterfall wall that drowns out city noise — an urban oasis.",
    image: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 8am–8pm (April–November)",
  },
  {
    name: "Greenacre Park",
    type: "pocket_park",
    city: "nyc",
    latitude: 40.7574,
    longitude: -73.9660,
    rating: 4.6,
    price: "Free",
    tags: ["Pocket Park", "Midtown East", "Waterfall", "Greenery", "Serene"],
    description: "A stunning East Midtown vest-pocket park with a massive waterfall and lush plantings — a miracle of urban design.",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 8am–8pm (April–November)",
  },
  {
    name: "Samuel Paley Plaza",
    type: "pocket_park",
    city: "nyc",
    latitude: 40.7610,
    longitude: -73.9720,
    rating: 4.5,
    price: "Free",
    tags: ["Pocket Park", "Midtown", "Public Space", "Chairs", "Rest"],
    description: "One of New York's finest pocket plazas, a cascade of water and moveable chairs just steps from Fifth Avenue.",
    image: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80",
    hours: "Daily dawn to dusk",
  },
  {
    name: "Washington Square Park",
    type: "pocket_park",
    city: "nyc",
    latitude: 40.7308,
    longitude: -73.9973,
    rating: 4.8,
    price: "Free",
    tags: ["Park", "Greenwich Village", "Fountain", "NYU", "Chess", "Iconic"],
    description: "The Greenwich Village's beloved town square — a fountain, arch, chess players, musicians, and the soul of downtown NYC.",
    image: "https://images.unsplash.com/photo-1564460576398-ef55d99548b2?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6am–1am",
  },

  // Scenic Views
  {
    name: "Top of the Rock",
    type: "scenic_view",
    city: "nyc",
    latitude: 40.7591,
    longitude: -73.9795,
    rating: 4.8,
    price: "$$$",
    tags: ["Views", "Rockefeller Center", "Midtown", "Empire State Building", "Sunset"],
    description: "The 70th floor observation deck of 30 Rockefeller Plaza — the best view of the Empire State Building in the city.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 8am–12am",
  },
  {
    name: "Brooklyn Heights Promenade",
    type: "scenic_view",
    city: "nyc",
    latitude: 40.6957,
    longitude: -73.9978,
    rating: 4.8,
    price: "Free",
    tags: ["Views", "Brooklyn", "Manhattan Skyline", "Promenade", "Romantic", "Walking"],
    description: "The most romantic waterfront walk in NYC, with unobstructed views of Lower Manhattan and the Brooklyn Bridge.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6am–12am",
  },
  {
    name: "The High Line",
    type: "scenic_view",
    city: "nyc",
    latitude: 40.7480,
    longitude: -74.0048,
    rating: 4.7,
    price: "Free",
    tags: ["Views", "Parks", "Chelsea", "Hudson River", "Art", "Gardens"],
    description: "An elevated linear park on a former rail line with Hudson River views, public art, and lush plantings through Chelsea.",
    image: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 7am–10pm (summer), 7am–7pm (winter)",
  },
  {
    name: "Gantry Plaza State Park",
    type: "scenic_view",
    city: "nyc",
    latitude: 40.7449,
    longitude: -73.9588,
    rating: 4.7,
    price: "Free",
    tags: ["Views", "Queens", "Long Island City", "Manhattan Skyline", "Waterfront"],
    description: "Long Island City's stunning waterfront park with arguably the best view of the Midtown Manhattan skyline.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 7am–9pm",
  },

  // Waterfront Spots
  {
    name: "Brooklyn Bridge Park",
    type: "waterfront_spot",
    city: "nyc",
    latitude: 40.7006,
    longitude: -73.9972,
    rating: 4.8,
    price: "Free",
    tags: ["Waterfront", "Brooklyn", "Park", "Views", "Pier", "Manhattan Bridge"],
    description: "Brooklyn's spectacular 85-acre waterfront park with iconic views, beaches, sports facilities, and cultural programming.",
    image: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 6am–1am",
  },
  {
    name: "The Seaport District",
    type: "waterfront_spot",
    city: "nyc",
    latitude: 40.7069,
    longitude: -74.0034,
    rating: 4.4,
    price: "Free",
    tags: ["Waterfront", "FiDi", "Historic", "Shops", "Views", "Ships"],
    description: "Lower Manhattan's historic cobblestoned district on the East River with tall ships, markets, and stunning bridge views.",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80",
    hours: "Daily",
  },
  {
    name: "Rockaway Beach",
    type: "waterfront_spot",
    city: "nyc",
    latitude: 40.5862,
    longitude: -73.8189,
    rating: 4.5,
    price: "Free",
    tags: ["Waterfront", "Beach", "Queens", "Surf", "Boardwalk", "Summer"],
    description: "NYC's most beloved ocean beach in Queens — surfing, boardwalk vendors, and the city's best beach community vibes.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    hours: "Daily (lifeguards Jun–Sep)",
  },

  // Hidden Spots
  {
    name: "Sylvan Terrace",
    type: "hidden_spot",
    city: "nyc",
    latitude: 40.8398,
    longitude: -73.9390,
    rating: 4.6,
    price: "Free",
    tags: ["Hidden", "Washington Heights", "Historic", "Wooden Houses", "Cobblestone"],
    description: "A magical cobblestone alley of 19th-century wooden row houses in Washington Heights — NYC's best-kept secret street.",
    image: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80",
    hours: "Always open",
  },
  {
    name: "Staple Street",
    type: "hidden_spot",
    city: "nyc",
    latitude: 40.7168,
    longitude: -74.0097,
    rating: 4.5,
    price: "Free",
    tags: ["Hidden", "TriBeCa", "Skybridge", "Historic", "Cobblestone"],
    description: "TriBeCa's most photogenic alley, featuring an elevated skybridge connecting two 19th-century brick warehouses.",
    image: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80",
    hours: "Always open",
  },
  {
    name: "Cortlandt Alley",
    type: "hidden_spot",
    city: "nyc",
    latitude: 40.7183,
    longitude: -74.0019,
    rating: 4.4,
    price: "Free",
    tags: ["Hidden", "TriBeCa", "Film Location", "Cobblestone", "Historic", "Gritty"],
    description: "A brooding TriBeCa alley that appears in countless films and TV shows — moody, atmospheric, and fascinatingly gritty.",
    image: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80",
    hours: "Always open",
  },

  // Architecture
  {
    name: "The Oculus",
    type: "architecture",
    city: "nyc",
    latitude: 40.7115,
    longitude: -74.0132,
    rating: 4.5,
    price: "Free",
    tags: ["Architecture", "WTC", "Santiago Calatrava", "Transit Hub", "Stunning"],
    description: "Santiago Calatrava's soaring white spine transit hub at the World Trade Center — one of NYC's most dramatic interiors.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Daily (transit hub hours)",
  },
  {
    name: "The Flatiron Building",
    type: "architecture",
    city: "nyc",
    latitude: 40.7411,
    longitude: -73.9897,
    rating: 4.7,
    price: "Free",
    tags: ["Architecture", "Flatiron", "Iconic", "Historic", "Triangular", "Landmark"],
    description: "One of NYC's most beloved and photographed landmarks — the 1902 triangular skyscraper that gave its neighborhood its name.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Exterior always visible",
  },
  {
    name: "Chrysler Building",
    type: "architecture",
    city: "nyc",
    latitude: 40.7516,
    longitude: -73.9755,
    rating: 4.8,
    price: "Free",
    tags: ["Architecture", "Art Deco", "Midtown", "Iconic", "Skyscraper"],
    description: "The world's most beautiful skyscraper — the Art Deco eagle gargoyles and stainless steel sunburst crown are breathtaking.",
    image: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
    hours: "Lobby Mon–Fri 8am–6pm",
  },

  // Local Gems
  {
    name: "City Reliquary",
    type: "local_gem",
    city: "nyc",
    latitude: 40.7147,
    longitude: -73.9564,
    rating: 4.6,
    price: "$",
    tags: ["Museum", "Quirky", "Williamsburg", "NYC History", "Community", "Eclectic"],
    description: "A tiny, beloved community museum in Williamsburg celebrating New York City history through wonderfully eclectic artifacts.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
    hours: "Thu–Sun 12pm–6pm",
  },
  {
    name: "Uncommonly Goods Warehouse",
    type: "local_gem",
    city: "nyc",
    latitude: 40.6853,
    longitude: -73.9899,
    rating: 4.4,
    price: "$$",
    tags: ["Shopping", "Brooklyn", "Quirky", "Unique Gifts", "Local"],
    description: "A destination boutique in Brooklyn with wonderfully unique gifts and goods from independent makers and designers.",
    image: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 10am–7pm, Sun 11am–6pm",
  },
  {
    name: "Obscura Antiques",
    type: "local_gem",
    city: "nyc",
    latitude: 40.7267,
    longitude: -73.9849,
    rating: 4.7,
    price: "$$",
    tags: ["Antiques", "Oddities", "East Village", "Curiosities", "Taxidermy"],
    description: "East Village's legendary cabinet of curiosities — taxidermy, medical antiques, Victorian oddities, and genuine treasure.",
    image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 12pm–8pm, Sun 1pm–7pm",
  },
];

async function importParks() {
  console.log("Starting parks & hidden gems import...");
  let inserted = 0;
  let skipped = 0;

  for (const place of parksPlaces) {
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

importParks().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
