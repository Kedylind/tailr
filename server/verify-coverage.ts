import { db } from "./storage";
import { places } from "@shared/schema";
import { sql } from "drizzle-orm";

const targetTypes = [
  'museum','gallery','jazz_bar','cinema',
  'boutique','vintage_shop','streetwear_shop','concept_store','bookstore','record_store','home_design','design_object_store','food_hall','market','farmers_market','popup_shop','specialty_grocery','wine_spirits_shop','florist','antique_shop','gift_shop',
  'concert_venue','comedy_club','theatre','party','activity_bar','festival','popup_event','class_workshop','tour','tasting_event','seasonal_event','sports_event','outdoor_activity','art_fair',
  'speakeasy','pocket_park','scenic_view','waterfront_spot','hidden_spot','architecture','local_gem','bakery','late_night','wine_bar'
];

async function verifyCoverage() {
  const result = await db.select({ type: places.type, count: sql`count(*)`.mapWith(Number) })
    .from(places)
    .groupBy(places.type)
    .orderBy(places.type);

  const typeMap = Object.fromEntries(result.map((r: {type: string, count: number}) => [r.type, r.count]));
  console.log('=== COVERAGE CHECK ===');
  let missing = 0;
  for (const t of targetTypes) {
    const count = typeMap[t] || 0;
    if (count === 0) missing++;
    console.log(`${count > 0 ? 'OK' : 'MISSING'} ${t}: ${count} places`);
  }
  console.log(`\n${missing === 0 ? 'All types covered!' : `${missing} types still missing`}`);
  process.exit(0);
}

verifyCoverage().catch((err) => {
  console.error("Verify failed:", err);
  process.exit(1);
});
