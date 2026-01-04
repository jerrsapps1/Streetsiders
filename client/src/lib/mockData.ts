import { useState, useEffect } from "react";
// Importing assets directly to ensure they are bundled
import foodTruckImg from "@assets/stock_images/food_truck_serving_c_dca1f57b.jpg";
import vintageImg from "@assets/stock_images/vintage_clothing_pop_06e06e27.jpg";
import tacoImg from "@assets/stock_images/taco_stand_street_ve_914ced30.jpg";

export type Vendor = {
  id: string;
  name: string;
  slug: string;
  category: "Food & Drink" | "Pop-ups & Markets" | "Mobile Services";
  description: string;
  shortDescription: string;
  primaryPhoto: string;
  additionalPhotos: string[];
  isActive: boolean;
  location: { lat: number; lng: number; label: string; lastUpdated: string };
  stats: { visits: number; favorites: number; returning: number };
  paymentTypes: string[];
  hours: string;
  instagram: string;
};

export const MOCK_VENDORS: Vendor[] = [
  {
    id: "v1",
    name: "El Camino Tacos",
    slug: "el-camino",
    category: "Food & Drink",
    description: "Authentic street tacos made with family recipes passed down for three generations. We move around the city to bring the heat to you.",
    shortDescription: "Authentic street tacos & salsas",
    primaryPhoto: tacoImg,
    additionalPhotos: [foodTruckImg],
    isActive: true,
    location: { lat: 30.2672, lng: -97.7431, label: "Downtown, 4th & Congress", lastUpdated: "10 min ago" },
    stats: { visits: 1240, favorites: 342, returning: 85 },
    paymentTypes: ["Cash", "Venmo", "Card"],
    hours: "Tue-Sat: 6pm - 2am",
    instagram: "@elcaminotacos"
  },
  {
    id: "v2",
    name: "Retro Threads Bus",
    slug: "retro-threads",
    category: "Pop-ups & Markets",
    description: "Curated vintage clothing from the 70s, 80s, and 90s. We turn our converted school bus into a mobile boutique.",
    shortDescription: "Curated vintage clothing bus",
    primaryPhoto: vintageImg,
    additionalPhotos: [],
    isActive: false,
    location: { lat: 30.2500, lng: -97.7500, label: "South Congress (Weekends)", lastUpdated: "2 days ago" },
    stats: { visits: 890, favorites: 210, returning: 45 },
    paymentTypes: ["Card", "Apple Pay"],
    hours: "Sat-Sun: 11am - 6pm",
    instagram: "@retrothreadsbus"
  },
  {
    id: "v3",
    name: "Morning Jolt",
    slug: "morning-jolt",
    category: "Food & Drink",
    description: "Espresso and pastries on wheels. Catch us before your morning commute.",
    shortDescription: "Espresso & pastries",
    primaryPhoto: foodTruckImg,
    additionalPhotos: [],
    isActive: true,
    location: { lat: 30.2700, lng: -97.7300, label: "East 6th & Comal", lastUpdated: "Just now" },
    stats: { visits: 2100, favorites: 560, returning: 120 },
    paymentTypes: ["Card", "Cash"],
    hours: "Mon-Fri: 7am - 12pm",
    instagram: "@morningjoltcoffee"
  }
];

// Simple hook to simulate reading/writing to local storage for favorites
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("streetsiders_favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const toggleFavorite = (vendorId: string) => {
    setFavorites(prev => {
      const next = prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId];
      localStorage.setItem("streetsiders_favorites", JSON.stringify(next));
      return next;
    });
  };

  const isFavorite = (vendorId: string) => favorites.includes(vendorId);

  return { favorites, toggleFavorite, isFavorite };
}
