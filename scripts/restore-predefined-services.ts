import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const categories = [
  { id: 'hair-care', name: 'Hair Care', description: 'Hair cutting, styling, coloring, and treatments', icon: '✂️', color: '#8B4513', order: 1 },
  { id: 'skin-care', name: 'Skin Care', description: 'Facials, skin treatments, and skincare services', icon: '💆', color: '#FFB6C1', order: 2 },
  { id: 'spa-massage', name: 'Spa & Massage', description: 'Body massage, spa treatments, and relaxation services', icon: '🧖', color: '#DDA0DD', order: 3 },
  { id: 'nail-care', name: 'Nail Care', description: 'Manicure, pedicure, and nail treatments', icon: '💅', color: '#FF1493', order: 4 },
  { id: 'makeup', name: 'Makeup', description: 'Makeup application, bridal makeup, and makeup services', icon: '💄', color: '#FF69B4', order: 5 },
  { id: 'eyebrow-threading', name: 'Eyebrow & Threading', description: 'Eyebrow shaping, threading, and eye treatments', icon: '👁️', color: '#8B7355', order: 6 },
  { id: 'waxing-hair-removal', name: 'Waxing & Hair Removal', description: 'Waxing, threading, laser hair removal', icon: '🪮', color: '#FFD700', order: 7 },
  { id: 'beard-care', name: 'Beard Care', description: 'Beard trimming, grooming, and treatments', icon: '🧔', color: '#654321', order: 8 },
  { id: 'hair-coloring', name: 'Hair Coloring', description: 'Hair dyeing, bleaching, and color treatments', icon: '🎨', color: '#FF6347', order: 9 },
  { id: 'extensions-treatments', name: 'Extensions & Treatments', description: 'Hair extensions, keratin, and other hair treatments', icon: '✨', color: '#FFD700', order: 10 },
  { id: 'body-care', name: 'Body Care', description: 'Body scrubs, body wraps, and body treatments', icon: '🛁', color: '#87CEEB', order: 11 },
  { id: 'wellness-services', name: 'Wellness Services', description: 'Yoga, meditation, and wellness treatments', icon: '🧘', color: '#90EE90', order: 12 },
];

const services = [
  { id: 'hair-cut', categoryId: 'hair-care', name: 'Haircut', description: 'Standard haircut service', price: '300', duration: 30 },
  { id: 'hair-wash-blow-dry', categoryId: 'hair-care', name: 'Hair Wash & Blow Dry', description: 'Professional hair wash and styling', price: '200', duration: 30 },
  { id: 'hair-trim', categoryId: 'hair-care', name: 'Hair Trim', description: 'Trim and shape', price: '150', duration: 20 },
  { id: 'facial', categoryId: 'skin-care', name: 'Facial', description: 'Basic facial treatment', price: '500', duration: 45 },
  { id: 'facial-massage', categoryId: 'skin-care', name: 'Facial with Massage', description: 'Facial with face and neck massage', price: '750', duration: 60 },
  { id: 'de-tan-facial', categoryId: 'skin-care', name: 'De-Tan Facial', description: 'Tan removal facial', price: '600', duration: 45 },
  { id: 'head-massage', categoryId: 'spa-massage', name: 'Head Massage', description: '30-minute head and neck massage', price: '400', duration: 30 },
  { id: 'full-body-massage', categoryId: 'spa-massage', name: 'Full Body Massage', description: 'Complete body massage therapy', price: '1000', duration: 60 },
  { id: 'foot-massage', categoryId: 'spa-massage', name: 'Foot Massage', description: 'Relaxing foot massage', price: '300', duration: 30 },
  { id: 'manicure', categoryId: 'nail-care', name: 'Manicure', description: 'Nail care and polish', price: '250', duration: 30 },
  { id: 'pedicure', categoryId: 'nail-care', name: 'Pedicure', description: 'Foot and toe nail care', price: '350', duration: 45 },
  { id: 'nail-art', categoryId: 'nail-care', name: 'Nail Art', description: 'Decorative nail designs', price: '400', duration: 45 },
  { id: 'makeup-touch-up', categoryId: 'makeup', name: 'Makeup Touch-up', description: 'Quick makeup application', price: '300', duration: 30 },
  { id: 'party-makeup', categoryId: 'makeup', name: 'Party Makeup', description: 'Full party makeup', price: '800', duration: 60 },
  { id: 'bridal-makeup', categoryId: 'makeup', name: 'Bridal Makeup', description: 'Premium bridal makeup service', price: '2500', duration: 90 },
  { id: 'eyebrow-threading', categoryId: 'eyebrow-threading', name: 'Eyebrow Threading', description: 'Eyebrow shaping with thread', price: '150', duration: 20 },
  { id: 'eyebrow-design', categoryId: 'eyebrow-threading', name: 'Eyebrow Design', description: 'Design and fill eyebrows', price: '250', duration: 30 },
  { id: 'full-body-wax', categoryId: 'waxing-hair-removal', name: 'Full Body Wax', description: 'Complete body waxing', price: '800', duration: 60 },
  { id: 'arm-wax', categoryId: 'waxing-hair-removal', name: 'Arm Wax', description: 'Arm waxing service', price: '200', duration: 20 },
  { id: 'leg-wax', categoryId: 'waxing-hair-removal', name: 'Leg Wax', description: 'Leg waxing service', price: '300', duration: 30 },
  { id: 'beard-trim', categoryId: 'beard-care', name: 'Beard Trim', description: 'Professional beard trimming', price: '250', duration: 30 },
  { id: 'beard-shaping', categoryId: 'beard-care', name: 'Beard Shaping', description: 'Detailed beard shaping', price: '350', duration: 40 },
  { id: 'hair-color', categoryId: 'hair-coloring', name: 'Hair Color', description: 'Hair dyeing service', price: '1000', duration: 90 },
  { id: 'hair-highlights', categoryId: 'hair-coloring', name: 'Hair Highlights', description: 'Partial hair coloring', price: '1500', duration: 120 },
  { id: 'hair-extensions', categoryId: 'extensions-treatments', name: 'Hair Extensions', description: 'Hair extension service', price: '3000', duration: 120 },
  { id: 'keratin-treatment', categoryId: 'extensions-treatments', name: 'Keratin Treatment', description: 'Keratin hair treatment', price: '2000', duration: 90 },
  { id: 'body-scrub', categoryId: 'body-care', name: 'Body Scrub', description: 'Exfoliating body scrub', price: '500', duration: 45 },
  { id: 'body-wrap', categoryId: 'body-care', name: 'Body Wrap', description: 'Therapeutic body wrap', price: '800', duration: 60 },
  { id: 'yoga-session', categoryId: 'wellness-services', name: 'Yoga Session', description: '30-minute yoga class', price: '500', duration: 30 },
  { id: 'meditation', categoryId: 'wellness-services', name: 'Meditation', description: 'Guided meditation', price: '300', duration: 30 },
];

async function main() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS predefined_service_categories (
      id varchar PRIMARY KEY,
      name varchar(100) NOT NULL UNIQUE,
      description text,
      icon varchar(50),
      color varchar(7) DEFAULT '#3B82F6',
      "order" integer DEFAULT 0,
      is_active boolean DEFAULT true,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS predefined_services (
      id varchar PRIMARY KEY,
      category_id varchar NOT NULL REFERENCES predefined_service_categories(id) ON DELETE CASCADE,
      name varchar(150) NOT NULL,
      description text,
      base_price decimal(10,2) DEFAULT '0',
      estimated_duration integer,
      is_active boolean DEFAULT true,
      "order" integer DEFAULT 0,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
  `);

  const categoryIdByName = new Map<string, string>();

  for (const category of categories) {
    const existing = await pool.query('SELECT id FROM predefined_service_categories WHERE name = $1 LIMIT 1', [category.name]);
    if (existing.rows.length > 0) {
      categoryIdByName.set(category.name, existing.rows[0].id);
      continue;
    }

    await pool.query(
      `INSERT INTO predefined_service_categories (id, name, description, icon, color, "order", is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true);`,
      [category.id, category.name, category.description, category.icon, category.color, category.order],
    );
    categoryIdByName.set(category.name, category.id);
  }

  for (const service of services) {
    const categoryId = categoryIdByName.get(categories.find((category) => category.id === service.categoryId)?.name || '');
    if (!categoryId) {
      throw new Error(`Missing category for service: ${service.id}`);
    }

    await pool.query(
      `INSERT INTO predefined_services (id, category_id, name, description, base_price, estimated_duration, is_active, "order")
       VALUES ($1, $2, $3, $4, $5, $6, true, 0)
       ON CONFLICT (id) DO UPDATE SET
         category_id = EXCLUDED.category_id,
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         base_price = EXCLUDED.base_price,
         estimated_duration = EXCLUDED.estimated_duration,
         is_active = EXCLUDED.is_active,
         updated_at = now();`,
      [service.id, categoryId, service.name, service.description, service.price, service.duration],
    );
  }

  const categoryCount = await pool.query('SELECT count(*)::int AS count FROM predefined_service_categories');
  const serviceCount = await pool.query('SELECT count(*)::int AS count FROM predefined_services');
  console.log(JSON.stringify({ categories: categoryCount.rows[0].count, services: serviceCount.rows[0].count }, null, 2));

  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end().catch(() => {});
  process.exit(1);
});