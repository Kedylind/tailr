import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const shopsExtended = [
  // Design Object Stores
  {
    name: "MoMA Design Store",
    type: "design_object_store",
    city: "nyc",
    latitude: 40.7614,
    longitude: -73.9786,
    rating: 4.5,
    price: "$$$",
    tags: ["Design", "Gifts", "Objects", "Midtown", "Museum Shop", "Curated"],
    description: "The world's best museum design shop — beautifully curated objects, gifts, and books that make art accessible.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80",
    hours: "Sat–Mon, Wed–Thu 10:30am–5:30pm, Fri 10:30am–8pm",
  },
  {
    name: "Matter",
    type: "design_object_store",
    city: "nyc",
    latitude: 40.7490,
    longitude: -74.0059,
    rating: 4.4,
    price: "$$$",
    tags: ["Design", "Furniture", "Chelsea", "Contemporary", "Objects"],
    description: "Chelsea's premier contemporary design gallery and shop with beautifully made furniture and objects from international designers.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80",
    hours: "Tue–Sat 11am–7pm",
  },
  {
    name: "Areaware",
    type: "design_object_store",
    city: "nyc",
    latitude: 40.7212,
    longitude: -73.9978,
    rating: 4.5,
    price: "$$",
    tags: ["Design", "Objects", "LES", "Playful", "Gifts"],
    description: "Beloved LES design studio and shop making clever, playful everyday objects that bring joy to ordinary routines.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80",
    hours: "Tue–Sat 11am–7pm, Sun 12pm–6pm",
  },

  // Food Halls
  {
    name: "Chelsea Market",
    type: "food_hall",
    city: "nyc",
    latitude: 40.7423,
    longitude: -74.0070,
    rating: 4.5,
    price: "$$",
    tags: ["Food Hall", "Chelsea", "Vendors", "Market", "Historic", "Lobster"],
    description: "NYC's original food hall in a landmark former Nabisco factory, packed with artisan vendors, restaurants, and specialty shops.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 7am–9pm, Sun 8am–8pm",
  },
  {
    name: "Eataly NYC Flatiron",
    type: "food_hall",
    city: "nyc",
    latitude: 40.7421,
    longitude: -73.9896,
    rating: 4.5,
    price: "$$",
    tags: ["Food Hall", "Italian", "Flatiron", "Gourmet", "Market"],
    description: "A sprawling Italian marketplace and food hall with fresh pasta, artisan cheeses, multiple restaurants, and a rooftop beer garden.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 8am–10pm, Fri–Sat 8am–11pm, Sun 9am–9pm",
  },
  {
    name: "Gotham West Market",
    type: "food_hall",
    city: "nyc",
    latitude: 40.7634,
    longitude: -73.9945,
    rating: 4.4,
    price: "$$",
    tags: ["Food Hall", "Hell's Kitchen", "Vendors", "Casual", "Lunch"],
    description: "A well-curated Hell's Kitchen food hall with a mix of grab-and-go vendors, from ramen to tacos to excellent coffee.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 7am–9pm, Sat–Sun 9am–8pm",
  },

  // Markets / Farmers Markets
  {
    name: "Union Square Greenmarket",
    type: "farmers_market",
    city: "nyc",
    latitude: 40.7359,
    longitude: -73.9906,
    rating: 4.7,
    price: "$$",
    tags: ["Farmers Market", "Union Square", "Local", "Seasonal", "Produce"],
    description: "NYC's most beloved farmers market — four days a week, over 140 regional farmers selling fresh produce, cheese, flowers, and more.",
    image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80",
    hours: "Mon, Wed, Fri, Sat 8am–6pm",
  },
  {
    name: "Brooklyn Flea",
    type: "market",
    city: "nyc",
    latitude: 40.7022,
    longitude: -73.9937,
    rating: 4.5,
    price: "$$",
    tags: ["Flea Market", "Brooklyn", "Vintage", "Antiques", "Food", "Weekend"],
    description: "Brooklyn's legendary weekend flea market with hundreds of vendors selling vintage goods, handmade crafts, and incredible food.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    hours: "Sat–Sun 10am–5pm",
  },
  {
    name: "Smorgasburg",
    type: "market",
    city: "nyc",
    latitude: 40.7216,
    longitude: -73.9573,
    rating: 4.6,
    price: "$$",
    tags: ["Food Market", "Brooklyn", "Outdoor", "Weekend", "Waterfront", "Street Food"],
    description: "The world's largest weekly open-air food market, with 100 local vendors serving extraordinary street food every weekend.",
    image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80",
    hours: "Sat 11am–6pm (Apr–Nov)",
  },

  // Specialty Grocery
  {
    name: "Zabar's",
    type: "specialty_grocery",
    city: "nyc",
    latitude: 40.7833,
    longitude: -73.9810,
    rating: 4.7,
    price: "$$",
    tags: ["Gourmet", "Deli", "Upper West Side", "Iconic", "Smoked Fish", "Cheese"],
    description: "The Upper West Side's iconic gourmet grocery and deli — extraordinary smoked fish, cheese, and prepared foods since 1934.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 8am–7:30pm, Sat 8am–8pm, Sun 9am–6pm",
  },
  {
    name: "Kalustyan's",
    type: "specialty_grocery",
    city: "nyc",
    latitude: 40.7464,
    longitude: -73.9840,
    rating: 4.7,
    price: "$$",
    tags: ["Spices", "International", "Murray Hill", "Specialty", "Pantry"],
    description: "A legendary two-story Curry Hill spice emporium with over 1,000 ingredients from around the world — a chef's paradise.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 10am–8pm, Sun 11am–7pm",
  },
  {
    name: "Murray's Cheese",
    type: "specialty_grocery",
    city: "nyc",
    latitude: 40.7332,
    longitude: -74.0043,
    rating: 4.7,
    price: "$$",
    tags: ["Cheese", "West Village", "Specialty", "Charcuterie", "Artisan"],
    description: "America's premier artisan cheese shop in the West Village, with expert mongers and an extraordinary selection of domestic and international cheeses.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 8am–8pm, Sun 9am–7pm",
  },

  // Wine & Spirits Shops
  {
    name: "Astor Wines & Spirits",
    type: "wine_spirits_shop",
    city: "nyc",
    latitude: 40.7284,
    longitude: -73.9938,
    rating: 4.7,
    price: "$$",
    tags: ["Wine", "Spirits", "NoHo", "Selection", "Staff Picks"],
    description: "Downtown's definitive wine and spirits destination, with knowledgeable staff, extraordinary range, and regular tastings.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 9am–9pm, Sun 12pm–6pm",
  },
  {
    name: "Chambers Street Wines",
    type: "wine_spirits_shop",
    city: "nyc",
    latitude: 40.7165,
    longitude: -74.0072,
    rating: 4.7,
    price: "$$",
    tags: ["Wine", "Natural Wine", "TriBeCa", "Importer", "Curated"],
    description: "TriBeCa's beloved wine shop specializing in small-production, natural, and biodynamic wines with exceptional curation.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 12pm–8pm, Sat 11am–8pm",
  },

  // Florists
  {
    name: "Starbright Floral Design",
    type: "florist",
    city: "nyc",
    latitude: 40.7487,
    longitude: -73.9930,
    rating: 4.6,
    price: "$$$",
    tags: ["Florist", "Midtown", "Arrangements", "Events", "Luxury"],
    description: "Midtown's most celebrated floral design studio, known for extraordinary arrangements and breathtaking event florals.",
    image: "https://images.unsplash.com/photo-1487530811015-780adf6f7fbd?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 9am–6pm, Sat 10am–4pm",
  },
  {
    name: "Putnam & Putnam",
    type: "florist",
    city: "nyc",
    latitude: 40.7490,
    longitude: -73.9946,
    rating: 4.7,
    price: "$$$",
    tags: ["Florist", "Chelsea", "Romantic", "Lush", "Bouquets"],
    description: "Chelsea's most sought-after floral studio, famous for lush, romantic arrangements that have become a NYC aesthetic standard.",
    image: "https://images.unsplash.com/photo-1487530811015-780adf6f7fbd?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 9am–6pm",
  },

  // Antique Shops
  {
    name: "Hell's Kitchen Flea Market",
    type: "antique_shop",
    city: "nyc",
    latitude: 40.7590,
    longitude: -73.9969,
    rating: 4.4,
    price: "$$",
    tags: ["Antiques", "Flea Market", "Hell's Kitchen", "Vintage", "Weekend"],
    description: "Manhattan's premier indoor antique market, with hundreds of dealers offering furniture, jewelry, art, and collectibles every weekend.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    hours: "Sat–Sun 9am–5pm",
  },
  {
    name: "Second Chance Antiques",
    type: "antique_shop",
    city: "nyc",
    latitude: 40.7260,
    longitude: -73.9960,
    rating: 4.3,
    price: "$$",
    tags: ["Antiques", "SoHo", "Furniture", "Mid-Century", "Treasures"],
    description: "A beloved SoHo antique shop with carefully sourced mid-century furniture, ceramics, and decorative objects.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 11am–7pm, Sun 12pm–6pm",
  },

  // Gift Shops
  {
    name: "Fishs Eddy",
    type: "gift_shop",
    city: "nyc",
    latitude: 40.7399,
    longitude: -73.9893,
    rating: 4.5,
    price: "$$",
    tags: ["Gifts", "Tableware", "Flatiron", "Quirky", "NYC-Themed"],
    description: "NYC's beloved tableware and gifts shop, famous for its eclectic collection of dishes, glasses, and New York-themed goods.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 10am–8pm, Sun 11am–7pm",
  },
  {
    name: "Economy Candy",
    type: "gift_shop",
    city: "nyc",
    latitude: 40.7188,
    longitude: -73.9888,
    rating: 4.7,
    price: "$",
    tags: ["Candy", "LES", "Iconic", "Nostalgic", "Gifts", "Fun"],
    description: "An LES institution since 1937 — floor-to-ceiling candy of every kind in a tiny, wonderfully chaotic shop.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 9am–6pm, Sun 10am–5pm",
  },
];

async function importShopsExtended() {
  console.log("Starting extended shops import...");
  let inserted = 0;
  let skipped = 0;

  for (const place of shopsExtended) {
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

importShopsExtended().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
