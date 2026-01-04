import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVendorSchema, insertVendorLocationSchema, insertScanEventSchema, insertCustomerFavoriteSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Vendor API Routes
  
  // GET /api/vendors - List all vendors
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.listVendors();
      res.json(vendors);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // GET /api/vendors/:slug - Get vendor by slug (with location and stats)
  app.get("/api/vendors/:slug", async (req, res) => {
    try {
      const vendor = await storage.getVendorBySlug(req.params.slug);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      
      const location = await storage.getCurrentLocation(vendor.id);
      const stats = await storage.getVendorStats(vendor.id);
      
      res.json({ ...vendor, location, stats });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // POST /api/vendors - Create new vendor
  app.post("/api/vendors", async (req, res) => {
    try {
      const validated = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(validated);
      res.status(201).json(vendor);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: error.message });
    }
  });
  
  // PATCH /api/vendors/:id - Update vendor
  app.patch("/api/vendors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateVendor(id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // POST /api/vendors/:id/location - Set vendor location (Go Live)
  app.post("/api/vendors/:id/location", async (req, res) => {
    try {
      const vendorId = parseInt(req.params.id);
      const validated = insertVendorLocationSchema.parse({ ...req.body, vendorId });
      const location = await storage.setVendorLocation(validated);
      
      // Also update vendor's isActive status if not already active
      await storage.updateVendor(vendorId, { isActive: true });
      
      res.json(location);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: error.message });
    }
  });
  
  // POST /api/vendors/:id/offline - Go offline
  app.post("/api/vendors/:id/offline", async (req, res) => {
    try {
      const vendorId = parseInt(req.params.id);
      await storage.updateVendor(vendorId, { isActive: false });
      res.json({ message: "Vendor is now offline" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Map API Routes
  
  // GET /api/map/vendors - Get nearby active vendors
  // Returns minimal DTO: id, name, slug, category, description, primary_photo_url, lat, lng, updated_at, stats
  app.get("/api/map/vendors", async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lng = parseFloat(req.query.lng as string);
      
      // Clamp radius to allowed values: 5, 10, 25 miles
      let radiusMiles = parseFloat(req.query.radiusMiles as string) || 10;
      if (![5, 10, 25].includes(radiusMiles)) {
        radiusMiles = 10; // Default to 10 miles
      }
      
      if (isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ message: "Valid lat and lng required" });
      }
      
      const vendors = await storage.getNearbyActiveVendors(lat, lng, radiusMiles);
      
      // Map to minimal DTO as specified
      const result = vendors.map(v => ({
        id: v.id,
        name: v.name,
        slug: v.slug,
        category: v.category,
        description: v.description,
        shortDescription: v.shortDescription,
        primaryPhotoUrl: v.primaryPhotoUrl,
        lat: v.location.lat,
        lng: v.location.lng,
        locationLabel: v.location.label,
        updatedAt: v.location.updatedAt,
        stats: {
          totalScans: v.stats.totalScans,
          totalFavorites: v.stats.totalFavorites
        }
      }));
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Scan & Favorites API Routes
  
  // POST /api/scans - Record a QR scan
  app.post("/api/scans", async (req, res) => {
    try {
      const validated = insertScanEventSchema.parse(req.body);
      const scan = await storage.recordScan(validated);
      res.status(201).json(scan);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: error.message });
    }
  });
  
  // POST /api/favorites - Add favorite
  app.post("/api/favorites", async (req, res) => {
    try {
      const validated = insertCustomerFavoriteSchema.parse(req.body);
      const favorite = await storage.addFavorite(validated);
      res.status(201).json(favorite);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      res.status(500).json({ message: error.message });
    }
  });
  
  // DELETE /api/favorites/:vendorId - Remove favorite
  app.delete("/api/favorites/:vendorId", async (req, res) => {
    try {
      const vendorId = parseInt(req.params.vendorId);
      const deviceFingerprint = req.query.deviceFingerprint as string;
      
      if (!deviceFingerprint) {
        return res.status(400).json({ message: "deviceFingerprint required" });
      }
      
      await storage.removeFavorite(vendorId, deviceFingerprint);
      res.json({ message: "Favorite removed" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // GET /api/favorites - List favorites
  app.get("/api/favorites", async (req, res) => {
    try {
      const deviceFingerprint = req.query.deviceFingerprint as string;
      
      if (!deviceFingerprint) {
        return res.status(400).json({ message: "deviceFingerprint required" });
      }
      
      const favorites = await storage.listFavorites(deviceFingerprint);
      res.json(favorites);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Invite Code API Routes
  
  // POST /api/invite-codes - Create invite code (admin)
  app.post("/api/invite-codes", async (req, res) => {
    try {
      const code = await storage.createInviteCode(req.body);
      res.status(201).json(code);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // GET /api/invite-codes/:code - Validate invite code
  app.get("/api/invite-codes/:code", async (req, res) => {
    try {
      const code = await storage.getInviteCode(req.params.code);
      if (!code) {
        return res.status(404).json({ message: "Invite code not found" });
      }
      if (!code.isActive || code.uses >= code.maxUses) {
        return res.status(400).json({ message: "Invite code is no longer valid" });
      }
      res.json({ valid: true, code });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // POST /api/invite-codes/:code/use - Use invite code
  app.post("/api/invite-codes/:code/use", async (req, res) => {
    try {
      const code = await storage.getInviteCode(req.params.code);
      if (!code) {
        return res.status(404).json({ message: "Invite code not found" });
      }
      if (!code.isActive || code.uses >= code.maxUses) {
        return res.status(400).json({ message: "Invite code is no longer valid" });
      }
      await storage.useInviteCode(req.params.code);
      res.json({ message: "Invite code used successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // GET /api/vendors/:id/by-id - Get vendor by ID (for dashboard)
  app.get("/api/vendors/:id/by-id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const vendor = await storage.getVendor(id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      
      const location = await storage.getCurrentLocation(vendor.id);
      const stats = await storage.getVendorStats(vendor.id);
      
      res.json({ ...vendor, location, stats });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
