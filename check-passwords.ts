import { Pool } from '@neondatabase/serverless';

async function checkPasswords() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  const pool = new Pool({ connectionString: dbUrl });

  try {
    const client = await pool.connect();
    
    const result = await client.query(`
      SELECT id, email, password FROM "users" 
      WHERE email LIKE '%test.com'
      LIMIT 5
    `);

    console.log('Stored passwords:');
    for (const row of result.rows) {
      console.log(`Email: ${row.email}`);
      console.log(`  Password: ${row.password}`);
      console.log(`  Length: ${row.password?.length || 'NULL'}`);
      console.log(`  Has dot: ${row.password?.includes('.') ? 'YES' : 'NO'}`);
      console.log('');
    }

    client.release();
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

checkPasswords();
