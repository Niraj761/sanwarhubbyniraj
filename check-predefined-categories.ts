import { db } from "./server/db";
import { predefinedServiceCategories } from "@shared/schema";

async function checkCategories() {
  try {
    const categories = await db.select().from(predefinedServiceCategories);
    console.log(`Found ${categories.length} predefined categories:`);
    categories.forEach((cat: any) => {
      console.log(`  - ${cat.name} (ID: ${cat.id})`);
    });

    if (categories.length === 0) {
      console.log("\n⚠️ No predefined categories found. Did you run the seed script?");
    }
  } catch (error) {
    console.error("Error checking categories:", error);
    process.exit(1);
  }

  process.exit(0);
}

checkCategories();
