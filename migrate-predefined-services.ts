import { db } from "./server/db";
import { sql } from "drizzle-orm";

async function runMigration() {
  try {
    console.log("Running migration: Create predefined_services table and add service references...");

    // Create the predefinedServices table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS predefined_services (
        id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
        category_id VARCHAR(36) NOT NULL REFERENCES predefined_service_categories(id) ON DELETE CASCADE,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        base_price NUMERIC(10, 2) DEFAULT '0',
        estimated_duration INTEGER,
        is_active BOOLEAN DEFAULT true,
        "order" INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ Created predefined_services table");

    // Add predefinedServiceId column to services table if it doesn't exist
    const tableInfo = await db.execute(sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'services' AND column_name = 'predefined_service_id'
    `);

    if (tableInfo.rows.length === 0) {
      await db.execute(sql`
        ALTER TABLE services 
        ADD COLUMN predefined_service_id VARCHAR(36) REFERENCES predefined_services(id) ON DELETE SET NULL
      `);
      console.log("✅ Added predefined_service_id column to services table");
    } else {
      console.log("✅ predefined_service_id column already exists");
    }

    console.log("✅ Migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigration();
