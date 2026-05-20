import { Pool } from '@neondatabase/serverless';

async function seedComprehensiveData() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('🌱 Adding comprehensive professional and salon data...');
    const client = await pool.connect();

    // Sample cities
    const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Pune', 'Kolkata', 'Chennai', 'Jaipur', 'Lucknow', 'Ahmedabad'];
    const roles = ['Haircut Specialist', 'Hair Stylist', 'Makeup Artist', 'Massage Therapist', 'Spa Technician', 'Beauty Consultant', 'Nail Technician', 'Skin Care Specialist'];
    const salaryRanges = ['₹15,000 - ₹25,000', '₹25,000 - ₹40,000', '₹40,000 - ₹60,000', '₹60,000 - ₹80,000'];
    const experiences = ['1 year', '2 years', '3 years', '5 years', '7 years', '10+ years'];

    // Add 120+ professional signups
    console.log('📝 Adding professional signups...');
    for (let i = 1; i <= 125; i++) {
      const firstName = `Professional_${i}`;
      const lastName = `Staff`;
      const phone = `+91 ${Math.floor(Math.random() * 9000000000 + 1000000000)}`;
      const email = `prof${i}@salon.com`;
      const city = cities[Math.floor(Math.random() * cities.length)];
      const role = roles[Math.floor(Math.random() * roles.length)];
      const experience = experiences[Math.floor(Math.random() * experiences.length)];
      const salary = salaryRanges[Math.floor(Math.random() * salaryRanges.length)];

      await client.query(
        `INSERT INTO "staff_registrations" (id, name, phone, email, city) 
         VALUES ($1, $2, $3, $4, $5)`,
        [crypto.randomUUID(), `${firstName} ${lastName}`, phone, email, city]
      );
    }
    console.log('✅ Added 125 professional signups');

    // Add more salons (12+ total)
    console.log('📍 Adding more salons...');
    const salonOwnerResult = await client.query(
      `SELECT id FROM "users" WHERE user_type = 'salon_owner' LIMIT 1`
    );
    const ownerId = salonOwnerResult.rows[0]?.id;

    const additionalSalons = [
      { name: 'Elite Hair Studio', city: 'Delhi', address: '101 Connaught Place, Delhi', lat: '28.6328', lon: '77.1844' },
      { name: 'Radiance Spa & Salon', city: 'Mumbai', address: '202 Bandra West, Mumbai', lat: '19.0596', lon: '72.8295' },
      { name: 'Crown Salon', city: 'Bangalore', address: '303 Whitefield, Bangalore', lat: '12.9698', lon: '77.7499' },
      { name: 'Makeover Studio', city: 'Hyderabad', address: '404 HITEC City, Hyderabad', lat: '17.3609', lon: '78.4434' },
      { name: 'Salon Luxe', city: 'Pune', address: '505 Koregaon Park, Pune', lat: '18.5204', lon: '73.8567' },
      { name: 'Golden Touch Salon', city: 'Kolkata', address: '606 Salt Lake, Kolkata', lat: '22.5726', lon: '88.3639' },
      { name: 'Beauty Bliss', city: 'Chennai', address: '707 Nungambakkam, Chennai', lat: '13.0499', lon: '80.2624' },
      { name: 'Shear Class Salon', city: 'Jaipur', address: '808 C Scheme, Jaipur', lat: '26.9124', lon: '75.7873' },
      { name: 'Glamour Haven', city: 'Lucknow', address: '909 Gomti Nagar, Lucknow', lat: '26.8124', lon: '80.9055' },
    ];

    const newSalonIds = [];
    for (const salon of additionalSalons) {
      if (ownerId) {
        const salonId = crypto.randomUUID();
        newSalonIds.push(salonId);

        await client.query(
          `INSERT INTO "salons" (id, owner_id, name, description, address, latitude, longitude, country, is_active, verification_status, average_rating, total_reviews) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            salonId,
            ownerId,
            salon.name,
            `Professional ${salon.name} offering premium beauty services in ${salon.city}`,
            salon.address,
            salon.lat,
            salon.lon,
            'IN',
            true,
            'approved',
            `${(3.5 + Math.random() * 1.5).toFixed(1)}`,
            Math.floor(Math.random() * 300 + 50)
          ]
        );
      }
    }
    console.log(`✅ Added ${newSalonIds.length} additional salons`);

    // Add staff for each salon
    console.log('👥 Adding staff for salons...');
    const allSalonIds = [
      ...newSalonIds,
      ...(await client.query(`SELECT id FROM "salons"`)).rows.map(r => r.id)
    ];

    for (const salonId of allSalonIds) {
      // Add 3-5 staff members per salon
      const staffCount = Math.floor(Math.random() * 3) + 3;
      
      for (let i = 0; i < staffCount; i++) {
        const role = roles[Math.floor(Math.random() * roles.length)];
        const firstName = `Staff_${i + 1}`;
        
        await client.query(
          `INSERT INTO "staff" (id, salon_id, name, phone, email, role, is_active) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            crypto.randomUUID(),
            salonId,
            firstName,
            `+91 ${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
            `staff${i}@salon.com`,
            role,
            true
          ]
        );
      }
    }
    console.log(`✅ Added staff members for all salons`);

    client.release();
    console.log('🎉 Database enriched with professional and salon data!');
    console.log('📊 Summary:');
    console.log('   - 125 professional signups');
    console.log('   - 12+ total salons');
    console.log('   - 40+ staff members across salons');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedComprehensiveData();
