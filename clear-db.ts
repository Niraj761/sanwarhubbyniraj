import { Pool } from '@neondatabase/serverless';

async function clearData() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('🗑️  Clearing existing data...');
    const client = await pool.connect();
    
    await client.query('TRUNCATE TABLE "working_hours", "services", "service_categories", "salons", "users" CASCADE');
    
    client.release();
    console.log('✅ Data cleared');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

clearData();
