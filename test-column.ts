import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

(async () => {
  try {
    const result = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='services' AND column_name='predefined_service_id'"
    );
    
    if (result.rows.length > 0) {
      console.log('✅ Column predefined_service_id exists in services table');
      console.log('Column info:', result.rows[0]);
    } else {
      console.log('❌ Column predefined_service_id NOT found');
    }
    
    await pool.end();
  } catch (err: any) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
