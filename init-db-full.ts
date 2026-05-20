import { Pool } from '@neondatabase/serverless';

async function initializeDatabaseComplete() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('📊 Creating complete database schema...');

    const client = await pool.connect();

    const createTablesSQL = `
      CREATE TABLE IF NOT EXISTS "sessions" (
        "sid" varchar PRIMARY KEY,
        "sess" jsonb NOT NULL,
        "expire" timestamp NOT NULL
      );

      CREATE TABLE IF NOT EXISTS "users" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "email" varchar UNIQUE,
        "password" varchar,
        "first_name" varchar NOT NULL,
        "last_name" varchar,
        "phone" varchar,
        "profile_image_url" varchar,
        "user_type" varchar DEFAULT 'customer' NOT NULL,
        "role" varchar DEFAULT 'user',
        "is_blocked" boolean DEFAULT false,
        "is_social_auth" boolean DEFAULT false,
        "social_provider" varchar,
        "social_id" varchar,
        "clerk_id" varchar UNIQUE,
        "brand_name" varchar,
        "brand_description" text,
        "is_brand_owner" boolean DEFAULT false,
        "is_active" boolean DEFAULT true,
        "is_verified" boolean DEFAULT false,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "salons" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "owner_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "brand_owner_id" varchar REFERENCES "users"("id") ON DELETE SET NULL,
        "brand_name" varchar,
        "name" varchar NOT NULL,
        "description" text,
        "phone" varchar,
        "address" text NOT NULL,
        "image_url" varchar,
        "promotional_video_url" varchar,
        "latitude" numeric,
        "longitude" numeric,
        "instagram_id" varchar,
        "facebook_id" varchar,
        "google_maps_link" text,
        "country" varchar DEFAULT 'IN',
        "average_rating" numeric DEFAULT 0,
        "total_reviews" integer DEFAULT 0,
        "confirmation_amount" integer DEFAULT 300,
        "monthly_fee" integer DEFAULT 10000,
        "admin_revenue_share" integer DEFAULT 20,
        "shopkeeper_revenue_share" integer DEFAULT 80,
        "is_active" boolean DEFAULT true,
        "is_premium" boolean DEFAULT false,
        "verification_status" varchar DEFAULT 'pending',
        "verification_notes" text,
        "verified_at" timestamp,
        "verified_by" varchar REFERENCES "users"("id"),
        "rejected_at" timestamp,
        "rejected_by" varchar REFERENCES "users"("id"),
        "rejection_reason" text,
        "queue_wait_time" integer,
        "queue_updated_at" timestamp,
        "queue_message" varchar,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "service_categories" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "name" varchar NOT NULL,
        "description" text,
        "icon" varchar,
        "color" varchar DEFAULT '#3B82F6',
        "order" integer DEFAULT 0,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "services" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "category_id" varchar REFERENCES "service_categories"("id") ON DELETE SET NULL,
        "name" varchar NOT NULL,
        "description" text,
        "price" numeric NOT NULL,
        "duration" integer NOT NULL,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "working_hours" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "day_of_week" integer,
        "is_open" boolean DEFAULT true,
        "open_time" varchar,
        "close_time" varchar,
        "break_start_time" varchar,
        "break_end_time" varchar,
        "opening_time" varchar,
        "closing_time" varchar,
        "created_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "salon_media" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "file_url" varchar NOT NULL,
        "file_type" varchar,
        "is_primary" boolean DEFAULT false,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "salon_offers" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "title" varchar NOT NULL,
        "description" text,
        "discount_percentage" integer,
        "discount_amount" numeric,
        "is_active" boolean DEFAULT true,
        "is_visible" boolean DEFAULT true,
        "valid_from" timestamp,
        "valid_till" timestamp,
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "staff" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "name" varchar NOT NULL,
        "phone" varchar,
        "email" varchar,
        "role" varchar,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "time_slots" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "staff_id" varchar REFERENCES "staff"("id") ON DELETE SET NULL,
        "date" varchar NOT NULL,
        "start_time" varchar NOT NULL,
        "end_time" varchar NOT NULL,
        "is_available" boolean DEFAULT true,
        "service_id" varchar REFERENCES "services"("id") ON DELETE SET NULL,
        "slot_type" varchar DEFAULT 'regular',
        "created_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "bookings" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "customer_id" varchar REFERENCES "users"("id") ON DELETE CASCADE,
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "service_id" varchar NOT NULL REFERENCES "services"("id") ON DELETE CASCADE,
        "time_slot_id" varchar REFERENCES "time_slots"("id") ON DELETE SET NULL,
        "staff_id" varchar REFERENCES "staff"("id") ON DELETE SET NULL,
        "booking_date" varchar,
        "booking_time" varchar,
        "status" varchar DEFAULT 'pending',
        "created_at" timestamp DEFAULT NOW(),
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "payment_orders" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "order_id" varchar UNIQUE,
        "customer_id" varchar REFERENCES "users"("id") ON DELETE CASCADE,
        "salon_id" varchar NOT NULL REFERENCES "salons"("id") ON DELETE CASCADE,
        "service_id" varchar REFERENCES "services"("id") ON DELETE CASCADE,
        "time_slot_id" varchar REFERENCES "time_slots"("id") ON DELETE CASCADE,
        "date" varchar,
        "staff_id" varchar REFERENCES "staff"("id") ON DELETE SET NULL,
        "total_amount" numeric,
        "confirmation_amount" integer,
        "payment_status" varchar DEFAULT 'pending',
        "is_processed" boolean DEFAULT false,
        "created_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "platform_stats" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "metric_name" varchar UNIQUE NOT NULL,
        "metric_value" integer DEFAULT 0,
        "updated_at" timestamp DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS "staff_registrations" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" varchar NOT NULL,
        "phone" varchar,
        "email" varchar,
        "city" varchar,
        "created_at" timestamp DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "sessions"("expire");
      CREATE INDEX IF NOT EXISTS "IDX_salons_owner_id" ON "salons"("owner_id");
      CREATE INDEX IF NOT EXISTS "IDX_salons_verification" ON "salons"("verification_status");
      CREATE INDEX IF NOT EXISTS "IDX_services_salon_id" ON "services"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_working_hours_salon_id" ON "working_hours"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_salon_media_salon_id" ON "salon_media"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_salon_offers_salon_id" ON "salon_offers"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_time_slots_salon_id" ON "time_slots"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_bookings_salon_id" ON "bookings"("salon_id");
      CREATE INDEX IF NOT EXISTS "IDX_staff_salon_id" ON "staff"("salon_id");
    `;

    const statements = createTablesSQL.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await client.query(statement);
        } catch (err: any) {
          if (!err.message.includes('already exists')) {
            console.error('Error executing:', statement.substring(0, 50), err.message);
          }
        }
      }
    }

    client.release();
    console.log('✅ Database schema created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating schema:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initializeDatabaseComplete();
