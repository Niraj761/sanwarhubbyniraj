import { Pool } from '@neondatabase/serverless';

async function seedDatabase() {
  const dbUrl = 'postgresql://neondb_owner:npg_4HZLf1eSdzVT@ep-empty-sound-aoa5lngm.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';
  
  const pool = new Pool({ connectionString: dbUrl });

  try {
    console.log('🌱 Starting database seed...');
    const client = await pool.connect();

    // Create test user
    const userId = crypto.randomUUID();
    await client.query(
      `INSERT INTO "users" (id, email, first_name, last_name, phone, user_type, is_active, is_verified) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [userId, 'owner@test.com', 'Raj', 'Kumar', '+91 9876543210', 'salon_owner', true, true]
    );
    console.log('✅ Created test user');

    // Create sample salons
    const salonIds = [];
    const salons = [
      { name: 'Glamour Salon & Spa', description: 'Premium salon with expert stylists', address: '123 Main Street, Delhi', phone: '+91 9876543210', lat: '28.7041', lon: '77.1025' },
      { name: 'Perfect Look Hair Studio', description: 'Best haircuts and coloring services', address: '456 Park Avenue, Mumbai', phone: '+91 9876543211', lat: '19.0760', lon: '72.8777' },
      { name: 'Beauty Paradise', description: 'Complete beauty and wellness center', address: '789 Market Road, Bangalore', phone: '+91 9876543212', lat: '12.9716', lon: '77.5946' }
    ];

    for (const salon of salons) {
      const salonId = crypto.randomUUID();
      salonIds.push(salonId);
      
      await client.query(
        `INSERT INTO "salons" (id, owner_id, name, description, address, phone, latitude, longitude, country, is_active, verification_status, average_rating, total_reviews) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [salonId, userId, salon.name, salon.description, salon.address, salon.phone, salon.lat, salon.lon, 'IN', true, 'approved', '4.5', 150]
      );
    }
    console.log(`✅ Created ${salonIds.length} sample salons`);

    // Create service categories and services
    const services = [
      { name: 'Haircut', price: '299', duration: 30 },
      { name: 'Hair Coloring', price: '799', duration: 90 },
      { name: 'Facial', price: '499', duration: 45 },
      { name: 'Massage', price: '599', duration: 60 },
      { name: 'Pedicure', price: '399', duration: 45 },
      { name: 'Manicure', price: '349', duration: 30 }
    ];

    for (const salonId of salonIds) {
      // Create category
      const categoryId = crypto.randomUUID();
      await client.query(
        `INSERT INTO "service_categories" (id, salon_id, name, description, color) 
         VALUES ($1, $2, $3, $4, $5)`,
        [categoryId, salonId, 'Beauty Services', 'All beauty and grooming services', '#3B82F6']
      );

      // Create services
      for (const service of services) {
        await client.query(
          `INSERT INTO "services" (id, salon_id, category_id, name, price, duration, is_active) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [crypto.randomUUID(), salonId, categoryId, service.name, service.price, service.duration, true]
        );
      }

      // Create working hours
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      for (const day of days) {
        await client.query(
          `INSERT INTO "working_hours" (id, salon_id, day_of_week, opening_time, closing_time, break_start_time, break_end_time, is_open) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [crypto.randomUUID(), salonId, day, '09:00', '21:00', '13:00', '14:00', true]
        );
      }
    }
    console.log('✅ Created service categories, services, and working hours');

    client.release();
    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();
