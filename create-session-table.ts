import { Pool } from '@neondatabase/serverless';

async function createSessionTable() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('📋 Creating session table...');
    const client = await pool.connect();

    // Create session table for connect-pg-simple
    await client.query(`
      CREATE TABLE IF NOT EXISTS "session" (
        "sid" varchar NOT NULL COLLATE "default",
        "sess" json NOT NULL,
        "expire" timestamp(6) NOT NULL,
        PRIMARY KEY ("sid")
      ) WITH (OIDS=FALSE);
    `);

    // Create index for cleanup (sessions that expire)
    await client.query(`
      CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
    `);

    console.log('✅ Session table created successfully!');

    client.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating session table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createSessionTable();
