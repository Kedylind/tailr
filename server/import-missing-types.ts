import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const missingTypes = [
  // popup_shop - for shops-boutiques section
  {
    name: "Market NYC at Essex Market",
    type: "popup_shop",
    city: "nyc",
    latitude: 40.7185,
    longitude: -73.9868,
    rating: 4.4,
    price: "$$",
    tags: ["Pop-up", "Market", "LES", "Vendors", "Local", "Rotating"],
    description: "Essex Market's rotating pop-up space on the Lower East Side, hosting emerging designers, local makers, and curated shop experiences.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    hours: "Tue–Sun 10am–8pm",
  },
  {
    name: "Industry City Pop-ups",
    type: "popup_shop",
    city: "nyc",
    latitude: 40.6518,
    longitude: -74.0107,
    rating: 4.5,
    price: "$$",
    tags: ["Pop-up", "Brooklyn", "Sunset Park", "Creative", "Market", "Makers"],
    description: "Sunset Park's creative campus hosts a rotating roster of pop-up shops from local designers, food brands, and independent makers.",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80",
    hours: "Sat–Sun 11am–6pm",
  },
  // wine_bar - for Hidden Gems "Quiet Wine Bars" subcategory
  {
    name: "Anfora",
    type: "wine_bar",
    city: "nyc",
    latitude: 40.7346,
    longitude: -74.0033,
    rating: 4.6,
    price: "$$",
    tags: ["Wine Bar", "West Village", "Natural Wine", "Intimate", "Cozy"],
    description: "A beloved West Village wine bar with a masterfully curated natural wine list and a warm, unpretentious neighborhood atmosphere.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 5pm–1am",
  },
  {
    name: "Ruffian Wine Bar",
    type: "wine_bar",
    city: "nyc",
    latitude: 40.7287,
    longitude: -73.9919,
    rating: 4.5,
    price: "$$",
    tags: ["Wine Bar", "East Village", "Natural Wine", "Small Plates", "Cozy"],
    description: "East Village's intimate natural wine bar with phenomenal small plates and an expertly chosen rotating wine selection.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 5pm–12am, Fri–Sat 4pm–1am, Sun 4pm–12am",
  },
];

async function importMissingTypes() {
  console.log("Adding missing type entries...");
  let inserted = 0;
  let skipped = 0;

  for (const place of missingTypes) {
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

importMissingTypes().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
