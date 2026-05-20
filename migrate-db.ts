import { Pool } from '@neondatabase/serverless';
import ws from 'ws';

// Configure WebSocket for Neon
const configurePool = (url: string) => {
  const pool = new Pool({ connectionString: url });
  return pool;
};

async function migrateDatabase() {
  const oldDbUrl = 'postgresql://neondb_owner:npg_BGrCetqS2M4l@ep-holy-recipe-a12iehy8-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
  const newDbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';

  let oldPool: Pool | null = null;
  let newPool: Pool | null = null;

  try {
    console.log('🔄 Connecting to databases...');
    
    oldPool = configurePool(oldDbUrl);
    newPool = configurePool(newDbUrl);

    // Test connections
    const oldConn = await oldPool.connect();
    const newConn = await newPool.connect();
    console.log('✅ Connected to both databases');
    oldConn.release();
    newConn.release();

    // Get all tables in order
    const tables = [
      'users',
      'sessions',
      'salon_owner_otps',
      'salons',
      'service_categories',
      'services',
      'staff',
      'staff_services',
      'staff_working_hours',
      'working_hours',
      'time_slots',
      'bookings',
      'walk_in_bookings',
      'reviews',
      'salon_facilities',
      'salon_products',
      'salon_offers',
      'salon_offer_usage',
      'salon_media',
      'salon_chats',
      'salon_followers',
      'brand_offers',
      'offer_usages',
      'brand_messages',
      'profile_visits',
      'help_tickets',
      'help_ticket_messages',
      'feedback',
      'referrals',
      'referral_milestones',
      'free_booking_credits',
      'notification_settings',
      'notification_history',
      'push_subscriptions',
      'salon_owner_accounts',
      'revenue_shares',
      'payment_orders',
      'faq',
      'sanwar_discount_cards',
      'upcoming_feature_videos',
      'platform_stats',
      'email_verification_otps',
      'password_reset_otps',
      'emergency_waitlists',
      'salon_emergency_configs',
      'emergency_slots'
    ];

    console.log('\n📋 Starting data migration...\n');

    for (const table of tables) {
      try {
        // Check if table exists in old database
        const tableExistsResult = await oldPool.query(
          `SELECT to_regclass('public."${table}"') as table_exists`
        );
        
        if (!tableExistsResult.rows[0]?.table_exists) {
          console.log(`⏭️  Skipping ${table} (doesn't exist in old database)`);
          continue;
        }

        // Get all data from old database
        const result = await oldPool.query(`SELECT * FROM "${table}"`);
        const rows = result.rows;

        if (rows.length === 0) {
          console.log(`⏸️  ${table}: No data to migrate`);
          continue;
        }

        // Get column names
        const columns = Object.keys(rows[0]);
        const columnsStr = columns.map(col => `"${col}"`).join(', ');
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');

        // Insert data into new database
        const insertQuery = `INSERT INTO "${table}" (${columnsStr}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`;
        
        for (const row of rows) {
          const values = columns.map(col => row[col]);
          await newPool.query(insertQuery, values);
        }

        console.log(`✅ ${table}: ${rows.length} records migrated`);
      } catch (tableError: any) {
        if (tableError.code === '42P01') {
          console.log(`⏭️  Skipping ${table} (table doesn't exist)`);
        } else {
          console.error(`❌ Error migrating ${table}:`, tableError.message);
        }
      }
    }

    console.log('\n🎉 Data migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    if (oldPool) await oldPool.end();
    if (newPool) await newPool.end();
  }
}

migrateDatabase().then(() => process.exit(0));
