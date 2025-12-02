import { db, storage } from "./storage";
import { sql } from "drizzle-orm";

const jazzBars = [
  // Legendary & Historic (5)
  {
    name: "Village Vanguard",
    type: "jazz_bar",
    latitude: 40.7362,
    longitude: -74.0020,
    rating: 4.9,
    price: "$$$",
    tags: ["legendary", "historic", "iconic", "classic", "heritage", "famous", "jazz", "live_music"],
    description: "Iconic basement jazz club renowned for its acoustics and historic live recordings.",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",
    hours: "Shows at 8:00pm and 10:00pm nightly"
  },
  {
    name: "Blue Note Jazz Club",
    type: "jazz_bar",
    latitude: 40.7306,
    longitude: -74.0003,
    rating: 4.8,
    price: "$$$",
    tags: ["legendary", "historic", "iconic", "famous", "jazz", "live_music", "world_class"],
    description: "World-famous jazz club hosting top-tier jazz legends and crossover artists.",
    image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800",
    hours: "Shows at 8:00pm and 10:30pm nightly"
  },
  {
    name: "Birdland",
    type: "jazz_bar",
    latitude: 40.7577,
    longitude: -73.9893,
    rating: 4.8,
    price: "$$$",
    tags: ["legendary", "historic", "iconic", "classic", "heritage", "famous", "jazz", "big_band"],
    description: "Historic jazz landmark known for big bands, vocalists, and long-running residencies.",
    image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800",
    hours: "Shows at 7:00pm and 9:30pm"
  },
  {
    name: "Smalls Jazz Club",
    type: "jazz_bar",
    latitude: 40.7335,
    longitude: -74.0028,
    rating: 4.7,
    price: "$$",
    tags: ["legendary", "historic", "iconic", "classic", "jazz", "live_music", "jam_session"],
    description: "Influential basement jazz club with nightly sets and famous late-night jam sessions.",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
    hours: "Shows at 7:30pm and 9:00pm, Jam sessions 11pm-3am"
  },
  {
    name: "Mezzrow",
    type: "jazz_bar",
    latitude: 40.7337,
    longitude: -74.0024,
    rating: 4.7,
    price: "$$",
    tags: ["legendary", "historic", "classic", "jazz", "piano", "acoustic", "intimate"],
    description: "Acoustic listening room featuring top-tier pianists and straight-ahead jazz.",
    image: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=800",
    hours: "Shows at 7:30pm and 9:00pm"
  },

  // Modern & Contemporary (5)
  {
    name: "Dizzy's Club",
    type: "jazz_bar",
    latitude: 40.7682,
    longitude: -73.9829,
    rating: 4.8,
    price: "$$$",
    tags: ["modern", "contemporary", "innovative", "jazz", "skyline", "lincoln_center"],
    description: "Lincoln Center's state-of-the-art jazz club with stunning skyline views.",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800",
    hours: "Shows at 7:30pm and 9:30pm"
  },
  {
    name: "The Jazz Gallery",
    type: "jazz_bar",
    latitude: 40.7449,
    longitude: -73.9884,
    rating: 4.6,
    price: "$$",
    tags: ["modern", "contemporary", "innovative", "fresh", "jazz", "experimental", "emerging_artists"],
    description: "Artist-focused venue spotlighting emerging jazz innovators and composers.",
    image: "https://images.unsplash.com/photo-1598517834392-d3e8facc3c1b?w=800",
    hours: "Shows at 7:30pm and 9:30pm"
  },
  {
    name: "The Django",
    type: "jazz_bar",
    latitude: 40.7197,
    longitude: -74.0047,
    rating: 4.7,
    price: "$$$",
    tags: ["modern", "contemporary", "jazz", "gypsy_jazz", "fusion", "lounge"],
    description: "Parisian-inspired subterranean lounge delivering nightly modern jazz sets.",
    image: "https://images.unsplash.com/photo-1485178575877-1a13bf489dfe?w=800",
    hours: "Live jazz from 7:30pm nightly"
  },
  {
    name: "Chelsea Table + Stage",
    type: "jazz_bar",
    latitude: 40.7452,
    longitude: -73.9934,
    rating: 4.5,
    price: "$$",
    tags: ["modern", "contemporary", "new", "jazz", "cabaret", "vocal_jazz"],
    description: "Modern performance venue for contemporary jazz, cabaret, and cross-genre artists.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800",
    hours: "Shows at 7:00pm and 9:30pm"
  },
  {
    name: "Sony Hall",
    type: "jazz_bar",
    latitude: 40.7582,
    longitude: -73.9862,
    rating: 4.5,
    price: "$$$",
    tags: ["modern", "contemporary", "jazz", "fusion", "large", "concert"],
    description: "Large-format venue presenting contemporary jazz stars, fusion acts, and touring artists.",
    image: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800",
    hours: "Shows at 7:00pm or 8:00pm"
  },

  // Intimate & Small (5)
  {
    name: "Cellar Dog",
    type: "jazz_bar",
    latitude: 40.7337,
    longitude: -74.0035,
    rating: 4.4,
    price: "$$",
    tags: ["intimate", "small", "cozy", "jazz", "basement", "casual", "young_crowd"],
    description: "Laid-back basement venue with live jazz, billiards, and a young crowd.",
    image: "https://images.unsplash.com/photo-1561489396-888724a1543d?w=800",
    hours: "Live jazz daily from 6:00pm"
  },
  {
    name: "Room 623",
    type: "jazz_bar",
    latitude: 40.8055,
    longitude: -73.9530,
    rating: 4.5,
    price: "$$",
    tags: ["intimate", "small", "cozy", "jazz", "harlem", "boutique", "hidden_gem"],
    description: "Boutique Harlem jazz lounge featuring curated ensembles and jams.",
    image: "https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?w=800",
    hours: "Shows at 7:00pm and 9:00pm"
  },
  {
    name: "Bill's Place",
    type: "jazz_bar",
    latitude: 40.8152,
    longitude: -73.9429,
    rating: 4.6,
    price: "$",
    tags: ["intimate", "small", "hidden_gem", "jazz", "harlem", "speakeasy", "byob"],
    description: "Historic Harlem speakeasy offering intimate, BYOB live jazz nights.",
    image: "https://images.unsplash.com/photo-1508854710579-5cecc3a9ff17?w=800",
    hours: "Fri-Sat 8:00pm and 10:00pm"
  },
  {
    name: "The Rum House",
    type: "jazz_bar",
    latitude: 40.7588,
    longitude: -73.9872,
    rating: 4.4,
    price: "$$",
    tags: ["intimate", "small", "cozy", "jazz", "cocktails", "vintage", "trio"],
    description: "Cozy cocktail bar with a vintage vibe and nightly jazz trios.",
    image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800",
    hours: "Live jazz nightly from early evening"
  },
  {
    name: "The Back Room at 605",
    type: "jazz_bar",
    latitude: 40.7606,
    longitude: -73.9939,
    rating: 4.3,
    price: "$$",
    tags: ["intimate", "small", "quiet", "jazz", "curated", "residencies"],
    description: "Small curated performance room holding intimate jazz showcases.",
    image: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=800",
    hours: "Shows at 7:00pm and 9:00pm"
  },

  // Large Clubs (5)
  {
    name: "Iridium",
    type: "jazz_bar",
    latitude: 40.7641,
    longitude: -73.9840,
    rating: 4.5,
    price: "$$$",
    tags: ["large", "big", "venue", "jazz", "guitar", "blues", "fusion"],
    description: "Guitar-focused jazz venue known for its Les Paul Monday tradition.",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800",
    hours: "Shows at 8:00pm"
  },
  {
    name: "City Winery NYC",
    type: "jazz_bar",
    latitude: 40.7414,
    longitude: -74.0092,
    rating: 4.6,
    price: "$$$",
    tags: ["large", "spacious", "concert", "venue", "jazz", "fusion", "wine"],
    description: "Large concert venue hosting national jazz and fusion acts.",
    image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800",
    hours: "Evening concerts at 7:30pm"
  },
  {
    name: "Zinc Bar",
    type: "jazz_bar",
    latitude: 40.7302,
    longitude: -74.0002,
    rating: 4.4,
    price: "$$",
    tags: ["large", "venue", "jazz", "brazilian", "afro_latin", "world_music"],
    description: "Known for Brazilian jazz nights and major instrumental showcases.",
    image: "https://images.unsplash.com/photo-1596367407372-96cb88503db6?w=800",
    hours: "Evening shows from 7:00pm"
  },
  {
    name: "The Roxy Bar",
    type: "jazz_bar",
    latitude: 40.7193,
    longitude: -74.0049,
    rating: 4.6,
    price: "$$$",
    tags: ["large", "spacious", "venue", "jazz", "upscale", "hotel", "lounge"],
    description: "Grand upscale lounge offering nightly jazz with extended-band formats.",
    image: "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=800",
    hours: "Live jazz 6:00pm to late night"
  },
  {
    name: "The Appel Room",
    type: "jazz_bar",
    latitude: 40.7684,
    longitude: -73.9831,
    rating: 4.8,
    price: "$$$$",
    tags: ["large", "big", "spacious", "concert", "venue", "jazz", "orchestra", "lincoln_center"],
    description: "Striking theater space with panoramic views hosting jazz orchestras and large ensembles.",
    image: "https://images.unsplash.com/photo-1504509546545-e000b4a62425?w=800",
    hours: "Ticketed concerts several nights weekly"
  },

  // Speakeasy-Style (5)
  {
    name: "The Flatiron Room",
    type: "jazz_bar",
    latitude: 40.7449,
    longitude: -73.9893,
    rating: 4.6,
    price: "$$$",
    tags: ["speakeasy", "hidden", "prohibition", "jazz", "whiskey", "vintage", "elegant"],
    description: "Vintage-inspired whiskey lounge with nightly jazz and refined ambiance.",
    image: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800",
    hours: "Live jazz 7 nights a week"
  },
  {
    name: "Dear Irving on Hudson",
    type: "jazz_bar",
    latitude: 40.7558,
    longitude: -73.9914,
    rating: 4.5,
    price: "$$$",
    tags: ["speakeasy", "secret", "hidden", "jazz", "art_deco", "cocktails", "rooftop"],
    description: "Art Deco cocktail lounge featuring curated jazz nights in an intimate speakeasy setting.",
    image: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800",
    hours: "Jazz on select evenings"
  },
  {
    name: "Prohibition",
    type: "jazz_bar",
    latitude: 40.7860,
    longitude: -73.9712,
    rating: 4.4,
    price: "$$",
    tags: ["speakeasy", "prohibition", "underground", "jazz", "swing", "vintage", "live_bands"],
    description: "Vintage-styled lounge with live jazz, swing bands, and nightly performances.",
    image: "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=800",
    hours: "Live bands every night"
  },
  {
    name: "The Bar Room at Temple Court",
    type: "jazz_bar",
    latitude: 40.7111,
    longitude: -74.0067,
    rating: 4.5,
    price: "$$$",
    tags: ["speakeasy", "hidden", "secret", "jazz", "elegant", "hotel", "cocktails"],
    description: "Elegant, dimly lit bar within the Beekman Hotel offering jazz-accompanied evenings.",
    image: "https://images.unsplash.com/photo-1560512823-829485b8bf24?w=800",
    hours: "Jazz on select evenings"
  },
  {
    name: "Hush Rooftop Lounge",
    type: "jazz_bar",
    latitude: 40.7487,
    longitude: -73.9786,
    rating: 4.3,
    price: "$$$",
    tags: ["speakeasy", "secret", "hidden", "jazz", "rooftop", "cocktails", "views"],
    description: "Hidden rooftop lounge with speakeasy-inspired jazz evenings.",
    image: "https://images.unsplash.com/photo-1621955964441-c173e01c135b?w=800",
    hours: "Jazz on select nights"
  },

  // Restaurant + Jazz (5)
  {
    name: "Minton's Playhouse",
    type: "jazz_bar",
    latitude: 40.8052,
    longitude: -73.9538,
    rating: 4.7,
    price: "$$$",
    tags: ["restaurant", "dining", "dinner", "supper_club", "jazz", "harlem", "historic", "bebop"],
    description: "Historic birthplace of bebop offering dinner service and curated jazz shows.",
    image: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800",
    hours: "Shows at 7:00pm and 9:00pm"
  },
  {
    name: "Fine & Rare",
    type: "jazz_bar",
    latitude: 40.7503,
    longitude: -73.9820,
    rating: 4.5,
    price: "$$$",
    tags: ["restaurant", "dining", "dinner", "supper_club", "jazz", "cocktails", "elegant"],
    description: "Elegant supper-club environment with nightly jazz trios and specialty cocktails.",
    image: "https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800",
    hours: "Jazz nightly from 6:30pm"
  },
  {
    name: "Rue B",
    type: "jazz_bar",
    latitude: 40.7268,
    longitude: -73.9792,
    rating: 4.3,
    price: "$$",
    tags: ["restaurant", "dining", "food", "jazz", "casual", "alphabet_city", "trio"],
    description: "Small restaurant-bar offering nightly jazz trios in a relaxed dining setting.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
    hours: "Live jazz from 8:00pm nightly"
  },
  {
    name: "Café Carlyle",
    type: "jazz_bar",
    latitude: 40.7752,
    longitude: -73.9632,
    rating: 4.9,
    price: "$$$$",
    tags: ["restaurant", "dining", "dinner", "supper_club", "jazz", "cabaret", "legendary", "elegant"],
    description: "Legendary cabaret room hosting jazz vocalists and orchestra-backed performances.",
    image: "https://images.unsplash.com/photo-1555992336-fb0d29498b13?w=800",
    hours: "Evening shows at 8:45pm"
  },
  {
    name: "The Roxy Bar Dinner Jazz",
    type: "jazz_bar",
    latitude: 40.7194,
    longitude: -74.0048,
    rating: 4.6,
    price: "$$$",
    tags: ["restaurant", "dining", "dinner", "food", "jazz", "hotel", "upscale", "lounge"],
    description: "Hotel dining lounge offering upscale dinner service with nightly jazz ensembles.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800",
    hours: "Live jazz 6:00pm to late nightly"
  }
];

async function seedJazzBars() {
  console.log("Seeding Jazz Bars...");
  
  for (const bar of jazzBars) {
    try {
      await storage.createPlace(bar);
      console.log(`✓ Created: ${bar.name}`);
    } catch (error: any) {
      if (error.message?.includes('duplicate') || error.code === '23505') {
        console.log(`⚠ Already exists: ${bar.name}`);
      } else {
        console.error(`✗ Failed to create ${bar.name}:`, error.message);
      }
    }
  }
  
  console.log("Jazz Bars seeding complete!");
  process.exit(0);
}

seedJazzBars().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
