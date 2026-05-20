import { Pool } from '@neondatabase/serverless';

async function checkSchema() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_BGrCetqS2M4l@ep-holy-recipe-a12iehy8-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('📋 Checking database schema...\n');
    const client = await pool.connect();

    // Get all tables
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    console.log('📊 Tables in database:');
    for (const row of tablesResult.rows) {
      console.log(`  - ${row.table_name}`);
    }

    // Check users table structure
    if (tablesResult.rows.some(r => r.table_name === 'users')) {
      console.log('\n📋 Users table columns:');
      const usersResult = await client.query(`
        SELECT column_name, data_type, is_nullable 
        FROM information_schema.columns 
        WHERE table_name = 'users'
        ORDER BY ordinal_position
      `);
      for (const col of usersResult.rows) {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      }
    }

    // Check bookings table structure
    if (tablesResult.rows.some(r => r.table_name === 'bookings')) {
      console.log('\n📋 Bookings table columns:');
      const bookingsResult = await client.query(`
        SELECT column_name, data_type, is_nullable 
        FROM information_schema.columns 
        WHERE table_name = 'bookings'
        ORDER BY ordinal_position
      `);
      for (const col of bookingsResult.rows) {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      }
    }

    // Count records
    console.log('\n📈 Record counts:');
    for (const table of tablesResult.rows) {
      const countResult = await client.query(`SELECT COUNT(*) FROM "${table.table_name}"`);
      const count = countResult.rows[0].count;
      console.log(`  - ${table.table_name}: ${count} records`);
    }

    client.release();
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

checkSchema();
