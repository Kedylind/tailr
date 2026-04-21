import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const nightlifePlaces = [
  // Concert Venues
  {
    name: "Madison Square Garden",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7505,
    longitude: -73.9934,
    rating: 4.7,
    price: "$$$",
    tags: ["Concert", "Iconic", "Arena", "Sports", "Midtown", "World's Most Famous Arena"],
    description: "The World's Most Famous Arena — Madison Square Garden has hosted every major artist from the Beatles to Beyoncé.",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Brooklyn Steel",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7218,
    longitude: -73.9366,
    rating: 4.8,
    price: "$$",
    tags: ["Concert", "Brooklyn", "Indie", "Live Music", "Mid-Size Venue"],
    description: "Brooklyn's most beloved mid-size music venue — great sightlines, excellent sound, and a fantastic programming calendar.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Webster Hall",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7299,
    longitude: -73.9892,
    rating: 4.5,
    price: "$$",
    tags: ["Concert", "Club", "East Village", "Historic", "Multi-Room"],
    description: "Historic East Village venue and club, a NYC entertainment institution since 1886 with multiple stages and dance floors.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Radio City Music Hall",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7599,
    longitude: -73.9798,
    rating: 4.7,
    price: "$$$",
    tags: ["Concert", "Art Deco", "Iconic", "Midtown", "Theater", "Rockettes"],
    description: "A breathtaking Art Deco palace in Rockefeller Center — seeing a show here is an unmissable New York experience.",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Bowery Ballroom",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7214,
    longitude: -73.9945,
    rating: 4.8,
    price: "$$",
    tags: ["Concert", "Indie", "LES", "Intimate", "Legendary"],
    description: "The perfect mid-size venue — legendary sound, intimate atmosphere, and a career-defining stop for indie artists.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },
  {
    name: "Music Hall of Williamsburg",
    type: "concert_venue",
    city: "nyc",
    latitude: 40.7195,
    longitude: -73.9583,
    rating: 4.7,
    price: "$$",
    tags: ["Concert", "Brooklyn", "Indie", "Live Music", "Williamsburg"],
    description: "Brooklyn's premier intimate concert hall with a great standing floor and balcony, known for breaking emerging artists.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    hours: "Event dependent",
  },

  // Comedy Clubs
  {
    name: "Comedy Cellar",
    type: "comedy_club",
    city: "nyc",
    latitude: 40.7313,
    longitude: -74.0002,
    rating: 4.8,
    price: "$$",
    tags: ["Comedy", "Iconic", "Greenwich Village", "Stand-Up", "Celebrity Drop-Ins"],
    description: "NYC's most legendary comedy club where Louis CK, Dave Chappelle, and every major comedian have worked out material.",
    image: "https://images.unsplash.com/photo-1527224538127-2104bb71c51b?auto=format&fit=crop&w=800&q=80",
    hours: "Daily shows from 7:30pm",
  },
  {
    name: "Gotham Comedy Club",
    type: "comedy_club",
    city: "nyc",
    latitude: 40.7389,
    longitude: -73.9938,
    rating: 4.6,
    price: "$$",
    tags: ["Comedy", "Stand-Up", "Chelsea", "Upscale", "Live Show"],
    description: "Chelsea's elegant comedy club with top-tier stand-up performances in a sophisticated, full-service venue.",
    image: "https://images.unsplash.com/photo-1527224538127-2104bb71c51b?auto=format&fit=crop&w=800&q=80",
    hours: "Shows Tue–Sun from 8pm",
  },
  {
    name: "Upright Citizens Brigade Theatre",
    type: "comedy_club",
    city: "nyc",
    latitude: 40.7261,
    longitude: -73.9927,
    rating: 4.6,
    price: "$",
    tags: ["Comedy", "Improv", "East Village", "Sketch", "Training Ground"],
    description: "The legendary improv and sketch comedy theater that launched Amy Poehler and countless SNL cast members.",
    image: "https://images.unsplash.com/photo-1527224538127-2104bb71c51b?auto=format&fit=crop&w=800&q=80",
    hours: "Shows daily from 7pm",
  },
  {
    name: "Stand Up NY",
    type: "comedy_club",
    city: "nyc",
    latitude: 40.7830,
    longitude: -73.9808,
    rating: 4.4,
    price: "$$",
    tags: ["Comedy", "Stand-Up", "Upper West Side", "Neighborhood", "Intimate"],
    description: "The Upper West Side's home for stand-up comedy since 1986, featuring both established headliners and rising stars.",
    image: "https://images.unsplash.com/photo-1527224538127-2104bb71c51b?auto=format&fit=crop&w=800&q=80",
    hours: "Shows Fri–Sat from 8pm, Sun 7pm",
  },

  // Theatres
  {
    name: "St. Ann's Warehouse",
    type: "theatre",
    city: "nyc",
    latitude: 40.6940,
    longitude: -73.9954,
    rating: 4.8,
    price: "$$$",
    tags: ["Theatre", "Brooklyn", "Avant-Garde", "International", "DUMBO"],
    description: "Brooklyn's most adventurous theater, presenting extraordinary international productions and site-specific works in DUMBO.",
    image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80",
    hours: "Show dependent",
  },
  {
    name: "The Public Theater",
    type: "theatre",
    city: "nyc",
    latitude: 40.7286,
    longitude: -73.9912,
    rating: 4.8,
    price: "$$",
    tags: ["Theatre", "Off-Broadway", "NYTW", "Downtown", "Shakespeare", "Groundbreaking"],
    description: "Home of Shakespeare in the Park and countless groundbreaking productions — A Chorus Line and Hamilton both started here.",
    image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80",
    hours: "Show dependent",
  },
  {
    name: "Playwrights Horizons",
    type: "theatre",
    city: "nyc",
    latitude: 40.7573,
    longitude: -73.9906,
    rating: 4.6,
    price: "$$",
    tags: ["Theatre", "Off-Broadway", "Hell's Kitchen", "New Works", "Literary"],
    description: "Theater Town's premier home for new American plays and musicals, with a 50-year legacy of launching major careers.",
    image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80",
    hours: "Show dependent",
  },
  {
    name: "Brooklyn Academy of Music (BAM)",
    type: "theatre",
    city: "nyc",
    latitude: 40.6862,
    longitude: -73.9779,
    rating: 4.7,
    price: "$$",
    tags: ["Theatre", "Dance", "Opera", "Brooklyn", "Avant-Garde", "Cutting-Edge"],
    description: "America's oldest performing arts academy, presenting cutting-edge theater, opera, dance, and film in Fort Greene.",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=80",
    hours: "Show dependent",
  },

  // Nightlife / Clubs / Parties
  {
    name: "House of Yes",
    type: "party",
    city: "nyc",
    latitude: 40.7086,
    longitude: -73.9311,
    rating: 4.7,
    price: "$$",
    tags: ["Nightlife", "Club", "Brooklyn", "Circus", "Immersive", "Costume", "Queer"],
    description: "Brooklyn's most theatrical nightlife venue — every night is a costume-encouraged, circus-infused party spectacle.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    hours: "Thu–Sat 9pm–4am",
  },
  {
    name: "Output",
    type: "party",
    city: "nyc",
    latitude: 40.7212,
    longitude: -73.9598,
    rating: 4.6,
    price: "$$",
    tags: ["Nightlife", "Electronic", "Williamsburg", "Rooftop", "Techno", "Dance"],
    description: "Williamsburg's premier electronic music club with a legendary rooftop and world-class DJs in an intimate industrial space.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    hours: "Fri–Sat 10pm–4am",
  },
  {
    name: "Nowadays",
    type: "party",
    city: "nyc",
    latitude: 40.7205,
    longitude: -73.8890,
    rating: 4.7,
    price: "$$",
    tags: ["Nightlife", "Electronic", "Queens", "Outdoor", "Garden", "Inclusive"],
    description: "Queens' beloved outdoor dance club with a gorgeous garden, diverse music programming, and the most welcoming crowd in NYC.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80",
    hours: "Fri–Sun 10pm–4am",
  },
  {
    name: "Le Bain",
    type: "party",
    city: "nyc",
    latitude: 40.7406,
    longitude: -74.0082,
    rating: 4.5,
    price: "$$$",
    tags: ["Nightlife", "Rooftop", "Meatpacking", "Trendy", "Views", "Hotel Club"],
    description: "The Standard Hotel's legendary rooftop club and disco ball paradise with spectacular Hudson River views.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    hours: "Thu–Sat 10pm–4am",
  },
  {
    name: "Cielo",
    type: "party",
    city: "nyc",
    latitude: 40.7406,
    longitude: -74.0071,
    rating: 4.6,
    price: "$$$",
    tags: ["Nightlife", "Electronic", "Meatpacking", "Dance", "Sound System", "House"],
    description: "Meatpacking's intimate house and techno club with the city's finest sound system and a world-class DJ lineup.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80",
    hours: "Wed–Sat 10pm–5am",
  },

  // Activity Bars
  {
    name: "Flatiron Room",
    type: "activity_bar",
    city: "nyc",
    latitude: 40.7394,
    longitude: -73.9901,
    rating: 4.6,
    price: "$$$",
    tags: ["Whiskey Bar", "Trivia", "Flatiron", "Cozy", "Cocktails", "Jazz"],
    description: "A stunning whiskey bar and entertainment venue with live jazz, trivia nights, and over 1,000 whiskies on offer.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 5pm–1am, Fri–Sat 5pm–2am, Sun 12pm–12am",
  },
  {
    name: "Two Boots Tavern",
    type: "activity_bar",
    city: "nyc",
    latitude: 40.7304,
    longitude: -73.9861,
    rating: 4.3,
    price: "$$",
    tags: ["Trivia", "Karaoke", "East Village", "Casual", "Pizza", "Fun"],
    description: "East Village's easygoing neighborhood bar with beloved weekly trivia nights, karaoke, and great pizza.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 12pm–2am",
  },
  {
    name: "Barcade",
    type: "activity_bar",
    city: "nyc",
    latitude: 40.7187,
    longitude: -73.9573,
    rating: 4.5,
    price: "$$",
    tags: ["Arcade", "Craft Beer", "Williamsburg", "Retro", "Fun", "Games"],
    description: "Williamsburg's beloved arcade bar with 40+ vintage arcade games, a phenomenal craft beer selection, and a great vibe.",
    image: "https://images.unsplash.com/photo-1578374173713-59c7df065e86?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 5pm–2am, Fri 4pm–4am, Sat–Sun 12pm–4am",
  },
];

async function importNightlife() {
  console.log("Starting nightlife & events import...");
  let inserted = 0;
  let skipped = 0;

  for (const place of nightlifePlaces) {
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

importNightlife().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
