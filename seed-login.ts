import { Pool } from '@neondatabase/serverless';
import crypto from 'crypto';
import { scryptSync } from 'crypto';

async function seedLoginData() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('🔐 Setting up login credentials...');
    const client = await pool.connect();

    // Clear existing test accounts to avoid duplicates
    await client.query(`DELETE FROM "users" WHERE email LIKE '%test.com'`);
    console.log('🗑️ Cleared existing test accounts');

    // Function to hash passwords using scrypt (matching auth.ts)
    const hashPassword = (password: string) => {
      const salt = crypto.randomBytes(16).toString("hex");
      const buf = scryptSync(password, salt, 64);
      return `${buf.toString("hex")}.${salt}`;
    };

    // Create test customer account
    const customerId = crypto.randomUUID();
    const customerPassword = hashPassword('customer123');
    
    await client.query(
      `INSERT INTO "users" (id, email, phone, password, first_name, last_name, user_type, is_active, created_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        customerId,
        'customer@test.com',
        '+91 9876543210',
        customerPassword,
        'Test',
        'Customer',
        'customer',
        true,
        new Date()
      ]
    );
    console.log('✅ Created customer account: customer@test.com / customer123');

    // Create test salon owner account
    const ownerId = crypto.randomUUID();
    const ownerPassword = hashPassword('owner123');
    
    await client.query(
      `INSERT INTO "users" (id, email, phone, password, first_name, last_name, user_type, is_active, created_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        ownerId,
        'owner@test.com',
        '+91 9876543211',
        ownerPassword,
        'Test',
        'Owner',
        'salon_owner',
        true,
        new Date()
      ]
    );
    console.log('✅ Created salon owner account: owner@test.com / owner123');

    // Create test professional account
    const profId = crypto.randomUUID();
    const profPassword = hashPassword('professional123');
    
    await client.query(
      `INSERT INTO "users" (id, email, phone, password, first_name, last_name, user_type, is_active, created_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        profId,
        'professional@test.com',
        '+91 9876543212',
        profPassword,
        'Test',
        'Professional',
        'customer',
        true,
        new Date()
      ]
    );
    console.log('✅ Created professional account: professional@test.com / professional123');

    console.log('\n🎉 Login setup complete!');
    console.log('\nTest Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 Customer:');
    console.log('   Email: customer@test.com');
    console.log('   Password: customer123');
    console.log('');
    console.log('🏢 Salon Owner:');
    console.log('   Email: owner@test.com');
    console.log('   Password: owner123');
    console.log('');
    console.log('💼 Professional:');
    console.log('   Email: professional@test.com');
    console.log('   Password: professional123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    client.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up login:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedLoginData();
