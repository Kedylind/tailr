import { storage } from "./storage";
import { places } from "@shared/schema";
import { db } from "./storage";
import { eq } from "drizzle-orm";

const hiddenExtended = [
  // Bakeries (for Hidden Gems "Neighborhood Bakeries" subcategory)
  {
    name: "Bien Cuit",
    type: "bakery",
    city: "nyc",
    latitude: 40.6869,
    longitude: -73.9914,
    rating: 4.7,
    price: "$$",
    tags: ["Bakery", "Brooklyn", "Boerum Hill", "Sourdough", "Artisan", "French"],
    description: "Brooklyn's finest French-influenced bakery, known for its long-fermented sourdoughs, croissants, and exceptional pastries.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 7am–7pm, Sat–Sun 8am–7pm",
  },
  {
    name: "Balthazar Bakery",
    type: "bakery",
    city: "nyc",
    latitude: 40.7237,
    longitude: -74.0004,
    rating: 4.6,
    price: "$$",
    tags: ["Bakery", "SoHo", "French", "Croissants", "Baguettes", "Iconic"],
    description: "SoHo's iconic French bakery and retail shop attached to Balthazar restaurant, with the city's best croissants and baguettes.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 7:30am–7pm, Sat–Sun 8am–7pm",
  },
  {
    name: "Runner & Stone",
    type: "bakery",
    city: "nyc",
    latitude: 40.6886,
    longitude: -73.9878,
    rating: 4.6,
    price: "$$",
    tags: ["Bakery", "Brooklyn", "Gowanus", "Sourdough", "Seasonal", "Café"],
    description: "A beautiful Gowanus bakery and café celebrated for its outstanding sourdough breads and stunning seasonal pastries.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 8am–6pm, Sat–Sun 8am–5pm",
  },
  {
    name: "Ovenly",
    type: "bakery",
    city: "nyc",
    latitude: 40.7147,
    longitude: -73.9611,
    rating: 4.5,
    price: "$$",
    tags: ["Bakery", "Williamsburg", "Brooklyn", "Cookies", "Salty Sweet", "Modern"],
    description: "Brooklyn's beloved modern bakery known for inventive salty-sweet flavor combinations, outstanding cookies, and great coffee.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 7am–7pm, Sat–Sun 8am–6pm",
  },
  {
    name: "Breads Bakery",
    type: "bakery",
    city: "nyc",
    latitude: 40.7393,
    longitude: -73.9882,
    rating: 4.8,
    price: "$$",
    tags: ["Bakery", "Flatiron", "Israeli", "Babka", "Croissants", "Sourdough"],
    description: "NYC's most celebrated babka, sold from a gorgeous Flatiron bakery with world-class croissants, challah, and rugelach.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 7am–8pm, Sat–Sun 8am–7pm",
  },

  // Late Night Eats (for Hidden Gems "Late Night Eats" subcategory)
  {
    name: "2AM Dumpling",
    type: "late_night",
    city: "nyc",
    latitude: 40.7156,
    longitude: -73.9980,
    rating: 4.5,
    price: "$",
    tags: ["Late Night", "Dumplings", "Chinatown", "Cheap", "Open Late", "Chinese"],
    description: "Chinatown's legendary late-night dumpling counter — 10 handmade pork dumplings for a few dollars, perfect after midnight.",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 10am–3am",
  },
  {
    name: "L'industrie Pizzeria",
    type: "late_night",
    city: "nyc",
    latitude: 40.7195,
    longitude: -73.9560,
    rating: 4.8,
    price: "$",
    tags: ["Late Night", "Pizza", "Williamsburg", "Slice", "Crispy", "Brooklyn"],
    description: "Williamsburg's best pizza by the slice — impossibly thin, crispy Neapolitan squares with perfect toppings, open late.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Thu 11am–11pm, Fri–Sun 11am–1am",
  },
  {
    name: "Veselka",
    type: "late_night",
    city: "nyc",
    latitude: 40.7280,
    longitude: -73.9896,
    rating: 4.5,
    price: "$",
    tags: ["Late Night", "Ukrainian", "East Village", "Diner", "24 Hours", "Pierogi"],
    description: "The East Village's 24-hour Ukrainian diner serving pierogi, borscht, and blintzes since 1954 — NYC's greatest late-night comfort.",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 24 hours",
  },
  {
    name: "Xi'an Famous Foods",
    type: "late_night",
    city: "nyc",
    latitude: 40.7155,
    longitude: -73.9993,
    rating: 4.6,
    price: "$",
    tags: ["Late Night", "Chinese", "Noodles", "Chinatown", "Cheap", "Spicy"],
    description: "NYC's favorite hand-ripped noodle shop, serving fiery Shaanxi-style noodles and lamb burgers until late — always worth the wait.",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    hours: "Daily 10:30am–11pm",
  },
  {
    name: "Russ & Daughters Café",
    type: "late_night",
    city: "nyc",
    latitude: 40.7220,
    longitude: -73.9877,
    rating: 4.7,
    price: "$$",
    tags: ["Late Night", "Jewish Deli", "LES", "Appetizing", "Bagels", "Smoked Fish"],
    description: "The full-service café extension of the legendary LES appetizing shop — smoked fish boards, bagels, and egg creams in a beautiful space.",
    image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=800&q=80",
    hours: "Mon–Fri 8am–10pm, Sat–Sun 8am–11pm",
  },
];

async function importHiddenExtended() {
  console.log("Starting hidden gems extended import (bakeries & late night)...");
  let inserted = 0;
  let skipped = 0;

  for (const place of hiddenExtended) {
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

importHiddenExtended().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
