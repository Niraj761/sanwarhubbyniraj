import { db } from "./server/db";
import { predefinedServiceCategories } from "./shared/schema";
import { sql } from "drizzle-orm";

const categories = [
  {
    name: "Hair Care",
    description: "Hair cutting, styling, coloring, and treatments",
    icon: "✂️",
    color: "#8B4513",
    order: 1
  },
  {
    name: "Skin Care",
    description: "Facials, skin treatments, and skincare services",
    icon: "💆",
    color: "#FFB6C1",
    order: 2
  },
  {
    name: "Spa & Massage",
    description: "Body massage, spa treatments, and relaxation services",
    icon: "🧖",
    color: "#DDA0DD",
    order: 3
  },
  {
    name: "Nail Care",
    description: "Manicure, pedicure, and nail treatments",
    icon: "💅",
    color: "#FF1493",
    order: 4
  },
  {
    name: "Makeup",
    description: "Makeup application, bridal makeup, and makeup services",
    icon: "💄",
    color: "#FF69B4",
    order: 5
  },
  {
    name: "Eyebrow & Threading",
    description: "Eyebrow shaping, threading, and eye treatments",
    icon: "👁️",
    color: "#8B7355",
    order: 6
  },
  {
    name: "Waxing & Hair Removal",
    description: "Waxing, threading, laser hair removal",
    icon: "🪮",
    color: "#FFD700",
    order: 7
  },
  {
    name: "Beard Care",
    description: "Beard trimming, grooming, and treatments",
    icon: "🧔",
    color: "#654321",
    order: 8
  },
  {
    name: "Hair Coloring",
    description: "Hair dyeing, bleaching, and color treatments",
    icon: "🎨",
    color: "#FF6347",
    order: 9
  },
  {
    name: "Extensions & Treatments",
    description: "Hair extensions, keratin, and other hair treatments",
    icon: "✨",
    color: "#FFD700",
    order: 10
  },
  {
    name: "Body Care",
    description: "Body scrubs, body wraps, and body treatments",
    icon: "🛁",
    color: "#87CEEB",
    order: 11
  },
  {
    name: "Wellness Services",
    description: "Yoga, meditation, and wellness treatments",
    icon: "🧘",
    color: "#90EE90",
    order: 12
  }
];

async function seedCategories() {
  try {
    console.log("Starting to seed predefined service categories...");

    // Clear existing categories (optional)
    // await db.delete(predefinedServiceCategories);

    // Insert categories
    for (const category of categories) {
      await db.insert(predefinedServiceCategories).values({
        name: category.name,
        description: category.description,
        icon: category.icon,
        color: category.color,
        order: category.order,
        isActive: true
      });
      console.log(`✅ Added category: ${category.name}`);
    }

    console.log("✅ All predefined service categories seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding categories:", error);
    process.exit(1);
  }
}

seedCategories();
