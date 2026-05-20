-- Migration to add predefined_service_categories table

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

-- Add predefined_category_id column to service_categories table if it doesn't exist
ALTER TABLE service_categories 
ADD COLUMN IF NOT EXISTS predefined_category_id varchar REFERENCES predefined_service_categories(id) ON DELETE SET NULL;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_predefined_service_categories_active ON predefined_service_categories(is_active);
CREATE INDEX IF NOT EXISTS idx_service_categories_predefined ON service_categories(predefined_category_id);
