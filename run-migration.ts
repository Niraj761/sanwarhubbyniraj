import { sql } from "drizzle-orm";
import { db } from "./server/db";
import fs from "fs";
import path from "path";

async function runMigration() {
  try {
    console.log("Running migration to create predefined_service_categories table...");

    const migrationSQL = `
      CREATE TABLE IF NOT EXISTS predefined_service_categories (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(100) NOT NULL UNIQUE,
        description text,
        icon varchar(50),
        color varchar(7) DEFAULT '#3B82F6',
        "order" integer DEFAULT 0,
        is_active boolean DEFAULT true,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );

      ALTER TABLE service_categories 
      ADD COLUMN IF NOT EXISTS predefined_category_id varchar REFERENCES predefined_service_categories(id) ON DELETE SET NULL;

      CREATE INDEX IF NOT EXISTS idx_predefined_service_categories_active ON predefined_service_categories(is_active);
      CREATE INDEX IF NOT EXISTS idx_service_categories_predefined ON service_categories(predefined_category_id);
    `;

    // Execute migration
    await db.execute(sql.raw(migrationSQL));
    
    console.log("✅ Migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration error:", error);
    process.exit(1);
  }
}

runMigration();
