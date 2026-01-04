import { storage } from "./storage";
import type { InsertVendor, InsertVendorLocation } from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");
  
  // Create vendors
  const vendor1Data: InsertVendor = {
    name: "El Camino Tacos",
    slug: "el-camino",
    category: "Food & Drink",
    description: "Authentic street tacos made with family recipes passed down for three generations. We move around the city to bring the heat to you.",
    shortDescription: "Authentic street tacos & salsas",
    primaryPhotoUrl: "/placeholder-food-truck.jpg",
    additionalPhotoUrls: [],
    isActive: true,
    city: "Austin",
    isFoundingVendor: true,
    foundingPrice: 2000,
    referralCode: "TACO-2024",
    paymentTypes: ["Cash", "Venmo", "Card"],
    hours: "Tue-Sat: 6pm - 2am",
    instagram: "@elcaminotacos"
  };
  
  const vendor2Data: InsertVendor = {
    name: "Retro Threads Bus",
    slug: "retro-threads",
    category: "Pop-ups & Markets",
    description: "Curated vintage clothing from the 70s, 80s, and 90s. We turn our converted school bus into a mobile boutique.",
    shortDescription: "Curated vintage clothing bus",
    primaryPhotoUrl: "/placeholder-vintage.jpg",
    additionalPhotoUrls: [],
    isActive: false,
    city: "Austin",
    isFoundingVendor: false,
    referralCode: "RETRO-2024",
    paymentTypes: ["Card", "Apple Pay"],
    hours: "Sat-Sun: 11am - 6pm",
    instagram: "@retrothreadsbus"
  };
  
  const vendor3Data: InsertVendor = {
    name: "Morning Jolt",
    slug: "morning-jolt",
    category: "Food & Drink",
    description: "Espresso and pastries on wheels. Catch us before your morning commute.",
    shortDescription: "Espresso & pastries",
    primaryPhotoUrl: "/placeholder-coffee.jpg",
    additionalPhotoUrls: [],
    isActive: true,
    city: "Austin",
    isFoundingVendor: true,
    foundingPrice: 2000,
    referralCode: "JOLT-2024",
    paymentTypes: ["Card", "Cash"],
    hours: "Mon-Fri: 7am - 12pm",
    instagram: "@morningjoltcoffee"
  };
  
  const vendor1 = await storage.createVendor(vendor1Data);
  const vendor2 = await storage.createVendor(vendor2Data);
  const vendor3 = await storage.createVendor(vendor3Data);
  
  console.log("✅ Created vendors:", vendor1.name, vendor2.name, vendor3.name);
  
  // Set locations for active vendors
  const location1: InsertVendorLocation = {
    vendorId: vendor1.id,
    lat: 30.2672,
    lng: -97.7431,
    label: "Downtown, 4th & Congress",
    isCurrent: true
  };
  
  const location2: InsertVendorLocation = {
    vendorId: vendor2.id,
    lat: 30.2500,
    lng: -97.7500,
    label: "South Congress (Weekends)",
    isCurrent: true
  };
  
  const location3: InsertVendorLocation = {
    vendorId: vendor3.id,
    lat: 30.2700,
    lng: -97.7300,
    label: "East 6th & Comal",
    isCurrent: true
  };
  
  await storage.setVendorLocation(location1);
  await storage.setVendorLocation(location2);
  await storage.setVendorLocation(location3);
  
  console.log("✅ Set vendor locations");
  
  // Create an invite code
  await storage.createInviteCode({
    code: "AUSTIN2024",
    city: "Austin",
    maxUses: 100,
    uses: 0,
    isActive: true
  });
  
  console.log("✅ Created invite code: AUSTIN2024");
  console.log("🎉 Seeding complete!");
}

seed().catch(console.error);
