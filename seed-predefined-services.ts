import { db } from "./server/db";
import { predefinedServices, predefinedServiceCategories } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seedPredefinedServices() {
  try {
    console.log("Seeding predefined services...");

    // Get all predefined categories
    const categories = await db.select().from(predefinedServiceCategories);
    const categoryMap: { [key: string]: string } = {};
    
    categories.forEach(cat => {
      categoryMap[cat.name] = cat.id;
    });

    // Define basic services for each category
    const basicServices = [
      // Hair Care Services
      { category: "Hair Care", name: "Haircut", description: "Standard haircut service", price: "300", duration: 30 },
      { category: "Hair Care", name: "Hair Wash & Blow Dry", description: "Professional hair wash and styling", price: "200", duration: 30 },
      { category: "Hair Care", name: "Hair Trim", description: "Trim and shape", price: "150", duration: 20 },
      
      // Skin Care Services
      { category: "Skin Care", name: "Facial", description: "Basic facial treatment", price: "500", duration: 45 },
      { category: "Skin Care", name: "Facial with Massage", description: "Facial with face and neck massage", price: "750", duration: 60 },
      { category: "Skin Care", name: "De-Tan Facial", description: "Tan removal facial", price: "600", duration: 45 },
      
      // Spa & Massage Services
      { category: "Spa & Massage", name: "Head Massage", description: "30-minute head and neck massage", price: "400", duration: 30 },
      { category: "Spa & Massage", name: "Full Body Massage", description: "Complete body massage therapy", price: "1000", duration: 60 },
      { category: "Spa & Massage", name: "Foot Massage", description: "Relaxing foot massage", price: "300", duration: 30 },
      
      // Nail Care Services
      { category: "Nail Care", name: "Manicure", description: "Nail care and polish", price: "250", duration: 30 },
      { category: "Nail Care", name: "Pedicure", description: "Foot and toe nail care", price: "350", duration: 45 },
      { category: "Nail Care", name: "Nail Art", description: "Decorative nail designs", price: "400", duration: 45 },
      
      // Makeup Services
      { category: "Makeup", name: "Makeup Touch-up", description: "Quick makeup application", price: "300", duration: 30 },
      { category: "Makeup", name: "Party Makeup", description: "Full party makeup", price: "800", duration: 60 },
      { category: "Makeup", name: "Bridal Makeup", description: "Premium bridal makeup service", price: "2500", duration: 90 },
      
      // Eyebrow & Threading Services
      { category: "Eyebrow & Threading", name: "Eyebrow Threading", description: "Eyebrow shaping with thread", price: "150", duration: 20 },
      { category: "Eyebrow & Threading", name: "Eyebrow Design", description: "Design and fill eyebrows", price: "250", duration: 30 },
      
      // Waxing & Hair Removal Services
      { category: "Waxing & Hair Removal", name: "Full Body Wax", description: "Complete body waxing", price: "800", duration: 60 },
      { category: "Waxing & Hair Removal", name: "Arm Wax", description: "Arm waxing service", price: "200", duration: 20 },
      { category: "Waxing & Hair Removal", name: "Leg Wax", description: "Leg waxing service", price: "300", duration: 30 },
      
      // Beard Care Services
      { category: "Beard Care", name: "Beard Trim", description: "Professional beard trimming", price: "250", duration: 30 },
      { category: "Beard Care", name: "Beard Shaping", description: "Detailed beard shaping", price: "350", duration: 40 },
      
      // Hair Coloring Services
      { category: "Hair Coloring", name: "Hair Color", description: "Hair dyeing service", price: "1000", duration: 90 },
      { category: "Hair Coloring", name: "Hair Highlights", description: "Partial hair coloring", price: "1500", duration: 120 },
      
      // Extensions & Treatments Services
      { category: "Extensions & Treatments", name: "Hair Extensions", description: "Hair extension service", price: "3000", duration: 120 },
      { category: "Extensions & Treatments", name: "Keratin Treatment", description: "Keratin hair treatment", price: "2000", duration: 90 },
      
      // Body Care Services
      { category: "Body Care", name: "Body Scrub", description: "Exfoliating body scrub", price: "500", duration: 45 },
      { category: "Body Care", name: "Body Wrap", description: "Therapeutic body wrap", price: "800", duration: 60 },
      
      // Wellness Services
      { category: "Wellness Services", name: "Yoga Session", description: "30-minute yoga class", price: "500", duration: 30 },
      { category: "Wellness Services", name: "Meditation", description: "Guided meditation", price: "300", duration: 30 },
    ];

    let addedCount = 0;

    for (const service of basicServices) {
      const categoryId = categoryMap[service.category];
      if (!categoryId) {
        console.warn(`⚠️ Category not found: ${service.category}`);
        continue;
      }

      await db.insert(predefinedServices).values({
        categoryId,
        name: service.name,
        description: service.description,
        basePrice: service.price,
        estimatedDuration: service.duration,
        isActive: true,
        order: addedCount,
      });

      addedCount++;
    }

    console.log(`✅ Successfully added ${addedCount} predefined services!`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding predefined services:", error);
    process.exit(1);
  }
}

seedPredefinedServices();
