import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const delis = [
  {
    name: "Katz's Delicatessen",
    type: "classic_deli",
    city: "nyc",
    latitude: 40.72224,
    longitude: -73.98737,
    rating: 4.7,
    price: "$$",
    tags: ["Pastrami", "NYC Icon", "When Harry Met Sally", "Cash Only"],
    description: "The most iconic deli in the world — that pastrami sandwich is a religious experience.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Wed 8am–10:45pm, Thu 8am–2:45am, Fri–Sun 24hrs",
  },
  {
    name: "2nd Avenue Deli",
    type: "classic_deli",
    city: "nyc",
    latitude: 40.74829,
    longitude: -73.97893,
    rating: 4.6,
    price: "$$",
    tags: ["Jewish Deli", "Matzo Ball Soup", "Old School", "Nostalgic"],
    description: "Old-school Jewish deli institution serving colossal corned beef and legendary matzo ball soup.",
    image: "https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6am–12am",
  },
  {
    name: "Carnegie Deli",
    type: "classic_deli",
    city: "nyc",
    latitude: 40.76523,
    longitude: -73.98101,
    rating: 4.4,
    price: "$$",
    tags: ["Midtown", "Overstuffed", "Cheesecake", "Tourist Fave"],
    description: "Midtown institution with ludicrously overstuffed sandwiches and legendary cheesecake since 1937.",
    image: "https://images.unsplash.com/photo-1471086569966-db3eebc25a59?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6:30am–3am",
  },
  {
    name: "Pastrami Queen",
    type: "classic_deli",
    city: "nyc",
    latitude: 40.76918,
    longitude: -73.95891,
    rating: 4.5,
    price: "$$",
    tags: ["Kosher", "UES", "Pastrami", "No Frills"],
    description: "Upper East Side's kosher pastrami throne — purists claim this rivals Katz's.",
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 11am–9pm",
  },
  {
    name: "Fine & Schapiro",
    type: "classic_deli",
    city: "nyc",
    latitude: 40.78203,
    longitude: -73.98121,
    rating: 4.4,
    price: "$$",
    tags: ["UWS", "Kosher", "Old School", "Neighborhood Staple"],
    description: "One of Manhattan's last surviving old-school kosher delis — brisket, knishes, and egg creams.",
    image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 11am–9pm",
  },
  {
    name: "La Bodega de Harlem",
    type: "bodega",
    city: "nyc",
    latitude: 40.79823,
    longitude: -73.94321,
    rating: 4.3,
    price: "$",
    tags: ["Bodega", "Spanish Harlem", "Community", "Authentic"],
    description: "True East Harlem bodega with excellent chopped cheese and a neighborhood soul you can feel.",
    image: "https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6am–11pm",
  },
  {
    name: "Associated Supermarket",
    type: "bodega",
    city: "nyc",
    latitude: 40.83721,
    longitude: -73.93982,
    rating: 4.2,
    price: "$",
    tags: ["Uptown", "Dominican", "Neighborhood", "Staple"],
    description: "Washington Heights bodega institution — ask for the chopped cheese, skip everything else.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6am–11pm",
  },
  {
    name: "Cherry Valley",
    type: "bodega",
    city: "nyc",
    latitude: 40.71832,
    longitude: -73.98742,
    rating: 4.4,
    price: "$",
    tags: ["LES", "24/7", "Chopped Cheese", "Iconic"],
    description: "LES bodega royalty — the chopped cheese here has its own Wikipedia page (basically).",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 24hrs",
  },
  {
    name: "United Brothers Fruit",
    type: "bodega",
    city: "nyc",
    latitude: 40.73491,
    longitude: -74.00322,
    rating: 4.5,
    price: "$",
    tags: ["West Village", "Fresh Produce", "Clean", "Community"],
    description: "West Village's beloved bodega with outstanding fresh produce and perfectly made deli sandwiches.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 7am–11pm",
  },
  {
    name: "Gristedes",
    type: "bodega",
    city: "nyc",
    latitude: 40.77212,
    longitude: -73.96123,
    rating: 4.0,
    price: "$",
    tags: ["UES", "Local Chain", "Late Night", "Reliable"],
    description: "UES neighborhood mainstay — not glamorous, but the deli counter sandwiches are reliable gold.",
    image: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 7am–12am",
  },
  {
    name: "Num Pang Kitchen",
    type: "sandwich_shop",
    city: "nyc",
    latitude: 40.74232,
    longitude: -73.98823,
    rating: 4.6,
    price: "$",
    tags: ["Cambodian Sandwich", "Fast Casual", "Spicy", "Cult Following"],
    description: "Cambodian-inspired sandwich shop with the city's most addictive five-spice glazed pork.",
    image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 11am–9pm, Sat–Sun 11am–8pm",
  },
  {
    name: "Defonte's Sandwich Shop",
    type: "sandwich_shop",
    city: "nyc",
    latitude: 40.67612,
    longitude: -74.00932,
    rating: 4.7,
    price: "$",
    tags: ["Italian Hero", "No Frills", "Brooklyn Legend", "Cash Only"],
    description: "Brooklyn sandwich legend since 1922 — the roast beef hero is a borough institution.",
    image: "https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 7am–4pm",
  },
  {
    name: "Parm",
    type: "sandwich_shop",
    city: "nyc",
    latitude: 40.72183,
    longitude: -73.99488,
    rating: 4.5,
    price: "$$",
    tags: ["Italian-American", "Hero Sandwiches", "Lively", "Chicken Parm"],
    description: "NoLIta spot making the city's best chicken parm heroes in a buzzy, red-sauce setting.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 11:30am–10pm",
  },
  {
    name: "Leo's Latticini (Corona Pork Store)",
    type: "sandwich_shop",
    city: "nyc",
    latitude: 40.75328,
    longitude: -73.86521,
    rating: 4.8,
    price: "$",
    tags: ["Queens Pilgrimage", "Italian", "Mozzarella", "Worth the Trip"],
    description: "Queens destination sandwich shop — the fresh mozzarella hero is worth the subway ride.",
    image: "https://images.unsplash.com/photo-1499028344343-cd173ffc68a9?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sat 8am–6pm",
  },
  {
    name: "Alidoro",
    type: "sandwich_shop",
    city: "nyc",
    latitude: 40.72327,
    longitude: -74.00431,
    rating: 4.7,
    price: "$$",
    tags: ["Italian", "Tiny", "No Menu", "Prosciutto"],
    description: "Tiny SoHo Italian sandwich shop with no menu — trust the man behind the counter completely.",
    image: "https://images.unsplash.com/photo-1475090169767-40ed8d18f67d?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 10am–5pm",
  },
  {
    name: "Russ & Daughters",
    type: "bagel_shop",
    city: "nyc",
    latitude: 40.71979,
    longitude: -73.98742,
    rating: 4.8,
    price: "$$",
    tags: ["Smoked Fish", "Appetizing", "NYC Legend", "Heritage"],
    description: "The century-old LES appetizing shop — smoked salmon on a bagel is their communion.",
    image: "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 8am–6pm, Sat–Sun 8am–7pm",
  },
  {
    name: "Ess-a-Bagel",
    type: "bagel_shop",
    city: "nyc",
    latitude: 40.75413,
    longitude: -73.97238,
    rating: 4.6,
    price: "$",
    tags: ["Hand-Rolled", "Thick Bagels", "NYC Classic", "Queue"],
    description: "NYC's most beloved hand-rolled bagels — thick, chewy, and piled high with everything.",
    image: "https://images.unsplash.com/photo-1527324688151-0e627063f2b1?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 6am–5pm, Sat 7am–5pm",
  },
  {
    name: "Tompkins Square Bagels",
    type: "bagel_shop",
    city: "nyc",
    latitude: 40.72682,
    longitude: -73.98139,
    rating: 4.7,
    price: "$",
    tags: ["East Village", "Creative Flavors", "Queue-Worthy", "Fresh"],
    description: "East Village bagel institution with creative flavors and a fiercely loyal morning crowd.",
    image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6:30am–6pm",
  },
  {
    name: "Absolute Bagels",
    type: "bagel_shop",
    city: "nyc",
    latitude: 40.80321,
    longitude: -73.96528,
    rating: 4.8,
    price: "$",
    tags: ["UWS", "Hand-Rolled", "Sesame", "No Frills"],
    description: "Upper West Side bagel obsession — sesame bagels so perfect they inspire borough-wide loyalty.",
    image: "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 6am–7pm",
  },
  {
    name: "Black Seed Bagels",
    type: "bagel_shop",
    city: "nyc",
    latitude: 40.72721,
    longitude: -73.99389,
    rating: 4.6,
    price: "$",
    tags: ["Montreal-Style", "Wood-Fired", "Modern", "Popular"],
    description: "Montreal-style wood-fired bagels — smaller, denser, and debatably more delicious than NY style.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Sun 7am–4pm",
  },
];

async function importDelis() {
  console.log("Starting delis & bodegas import...");
  let inserted = 0;
  let skipped = 0;

  for (const deli of delis) {
    const existing = await db
      .select()
      .from(places)
      .where(eq(places.name, deli.name))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  SKIP (already exists): ${deli.name}`);
      skipped++;
      continue;
    }

    await storage.createPlace(deli);
    console.log(`  INSERTED: ${deli.name} [${deli.type}]`);
    inserted++;
  }

  console.log(`\nDone. ${inserted} inserted, ${skipped} skipped.`);
  process.exit(0);
}

importDelis().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
