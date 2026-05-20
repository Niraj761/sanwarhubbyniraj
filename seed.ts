import { db } from "./server/db";
import { users, salons, services, serviceCategories, workingHours } from "./shared/schema";
import { nanoid } from "nanoid";

async function seed() {
  try {
    console.log("🌱 Starting database seed...");

    // Create a test user (salon owner)
    const ownerId = nanoid();
    await db.insert(users).values({
      id: ownerId,
      email: "owner@test.com",
      firstName: "Raj",
      lastName: "Kumar",
      phone: "+91 9876543210",
      userType: "salon_owner",
      isActive: true,
      isVerified: true,
    });
    console.log("✅ Created test user");

    // Create sample salons
    const salonIds = [];
    const salonData = [
      {
        name: "Glamour Salon & Spa",
        description: "Premium salon with expert stylists and modern facilities",
        address: "123 Main Street, Delhi",
        phone: "+91 9876543210",
        latitude: "28.7041",
        longitude: "77.1025",
        city: "Delhi",
        country: "IN",
      },
      {
        name: "Perfect Look Hair Studio",
        description: "Best haircuts and coloring services in town",
        address: "456 Park Avenue, Mumbai",
        phone: "+91 9876543211",
        latitude: "19.0760",
        longitude: "72.8777",
        city: "Mumbai",
        country: "IN",
      },
      {
        name: "Beauty Paradise",
        description: "Complete beauty and wellness center",
        address: "789 Market Road, Bangalore",
        phone: "+91 9876543212",
        latitude: "12.9716",
        longitude: "77.5946",
        city: "Bangalore",
        country: "IN",
      },
    ];

    for (const salon of salonData) {
      const salonId = nanoid();
      salonIds.push(salonId);
      
      await db.insert(salons).values({
        id: salonId,
        ownerId,
        name: salon.name,
        description: salon.description,
        address: salon.address,
        phone: salon.phone,
        latitude: salon.latitude,
        longitude: salon.longitude,
        country: salon.country,
        isActive: true,
        verificationStatus: "approved",
        averageRating: "4.5",
        totalReviews: 150,
      });
    }
    console.log(`✅ Created ${salonIds.length} sample salons`);

    // Create service categories and services for each salon
    const services_data = [
      { name: "Haircut", price: "299", duration: 30 },
      { name: "Hair Coloring", price: "799", duration: 90 },
      { name: "Facial", price: "499", duration: 45 },
      { name: "Massage", price: "599", duration: 60 },
      { name: "Pedicure", price: "399", duration: 45 },
      { name: "Manicure", price: "349", duration: 30 },
    ];

    for (const salonId of salonIds) {
      // Create category
      const categoryId = nanoid();
      await db.insert(serviceCategories).values({
        id: categoryId,
        salonId,
        name: "Beauty Services",
        description: "All beauty and grooming services",
        color: "#3B82F6",
      });

      // Create services
      for (const service of services_data) {
        await db.insert(services).values({
          id: nanoid(),
          salonId,
          categoryId,
          name: service.name,
          price: service.price,
          duration: parseInt(service.duration),
          isActive: true,
        });
      }

      // Create working hours (9 AM to 9 PM, all days)
      const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      for (const day of days) {
        await db.insert(workingHours).values({
          id: nanoid(),
          salonId,
          dayOfWeek: day,
          openingTime: "09:00",
          closingTime: "21:00",
          breakStartTime: "13:00",
          breakEndTime: "14:00",
          isOpen: true,
        });
      }
    }
    console.log("✅ Created service categories, services, and working hours");

    console.log("🎉 Database seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
