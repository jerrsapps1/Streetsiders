import { 
  vendors, vendorLocations, vendorStats, scanEvents, customerFavorites,
  events, eventCheckIns, vendorInvites, inviteCodes,
  type InsertVendor, type Vendor, type InsertVendorLocation, type VendorLocation,
  type InsertVendorStats, type VendorStats, type InsertScanEvent, type ScanEvent,
  type InsertCustomerFavorite, type CustomerFavorite, type InsertEvent, type Event,
  type InsertEventCheckIn, type EventCheckIn, type InsertVendorInvite, type VendorInvite,
  type InsertInviteCode, type InviteCode
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc, asc } from "drizzle-orm";

export interface IStorage {
  // Vendors
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  getVendor(id: number): Promise<Vendor | undefined>;
  getVendorBySlug(slug: string): Promise<Vendor | undefined>;
  listVendors(): Promise<Vendor[]>;
  updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor>;
  deleteVendor(id: number): Promise<void>;
  
  // Vendor Locations
  setVendorLocation(location: InsertVendorLocation): Promise<VendorLocation>;
  getCurrentLocation(vendorId: number): Promise<VendorLocation | undefined>;
  getNearbyActiveVendors(lat: number, lng: number, radiusMiles: number): Promise<Array<Vendor & { location: VendorLocation; stats: VendorStats }>>;
  
  // Vendor Stats
  getVendorStats(vendorId: number): Promise<VendorStats | undefined>;
  incrementScans(vendorId: number): Promise<void>;
  incrementFavorites(vendorId: number): Promise<void>;
  decrementFavorites(vendorId: number): Promise<void>;
  
  // Scan Events
  recordScan(scan: InsertScanEvent): Promise<ScanEvent>;
  
  // Customer Favorites
  addFavorite(favorite: InsertCustomerFavorite): Promise<CustomerFavorite>;
  removeFavorite(vendorId: number, deviceFingerprint: string): Promise<void>;
  listFavorites(deviceFingerprint: string): Promise<Array<Vendor & { location?: VendorLocation }>>;
  
  // Events
  createEvent(event: InsertEvent): Promise<Event>;
  getEvent(id: number): Promise<Event | undefined>;
  listEvents(): Promise<Event[]>;
  
  // Event Check-ins
  checkInToEvent(checkIn: InsertEventCheckIn): Promise<EventCheckIn>;
  checkOutFromEvent(id: number): Promise<void>;
  
  // Vendor Invites
  createVendorInvite(invite: InsertVendorInvite): Promise<VendorInvite>;
  
  // Invite Codes
  createInviteCode(code: InsertInviteCode): Promise<InviteCode>;
  getInviteCode(code: string): Promise<InviteCode | undefined>;
  useInviteCode(code: string): Promise<void>;
}

export class DbStorage implements IStorage {
  // Vendors
  async createVendor(vendor: InsertVendor): Promise<Vendor> {
    const [newVendor] = await db.insert(vendors).values(vendor).returning();
    
    // Initialize stats for new vendor
    await db.insert(vendorStats).values({ vendorId: newVendor.id });
    
    return newVendor;
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    return vendor;
  }

  async getVendorBySlug(slug: string): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.slug, slug));
    return vendor;
  }

  async listVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).orderBy(desc(vendors.createdAt));
  }

  async updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor> {
    const [updated] = await db
      .update(vendors)
      .set({ ...vendor, updatedAt: new Date() })
      .where(eq(vendors.id, id))
      .returning();
    return updated;
  }

  async deleteVendor(id: number): Promise<void> {
    await db.delete(vendors).where(eq(vendors.id, id));
  }

  // Vendor Locations
  async setVendorLocation(location: InsertVendorLocation): Promise<VendorLocation> {
    // Mark all previous locations as not current
    await db
      .update(vendorLocations)
      .set({ isCurrent: false })
      .where(eq(vendorLocations.vendorId, location.vendorId));
    
    // Insert new location
    const [newLocation] = await db
      .insert(vendorLocations)
      .values({ ...location, isCurrent: true })
      .returning();
    
    return newLocation;
  }

  async getCurrentLocation(vendorId: number): Promise<VendorLocation | undefined> {
    const [location] = await db
      .select()
      .from(vendorLocations)
      .where(and(
        eq(vendorLocations.vendorId, vendorId),
        eq(vendorLocations.isCurrent, true)
      ));
    return location;
  }

  async getNearbyActiveVendors(lat: number, lng: number, radiusMiles: number): Promise<Array<Vendor & { location: VendorLocation; stats: VendorStats }>> {
    // Haversine formula to calculate distance
    // For production, use PostGIS with ST_DWithin for better performance
    const radiusInMeters = radiusMiles * 1609.34;
    
    // Bounding box prefilter for performance
    // 1 degree latitude ≈ 111km, 1 degree longitude varies by latitude
    const latDelta = radiusMiles / 69.0; // ~69 miles per degree latitude
    const lngDelta = radiusMiles / (69.0 * Math.cos(lat * Math.PI / 180));
    
    const minLat = lat - latDelta;
    const maxLat = lat + latDelta;
    const minLng = lng - lngDelta;
    const maxLng = lng + lngDelta;
    
    // 12 hours ago for freshness filter (optional - commented for demo)
    // const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    
    const results = await db
      .select()
      .from(vendors)
      .innerJoin(vendorLocations, and(
        eq(vendors.id, vendorLocations.vendorId),
        eq(vendorLocations.isCurrent, true)
      ))
      .leftJoin(vendorStats, eq(vendors.id, vendorStats.vendorId))
      .where(eq(vendors.isActive, true));
    
    // Filter by bounding box first, then precise Haversine distance
    const filtered = results.filter((row: any) => {
      const loc = row.vendor_locations;
      
      // Bounding box prefilter
      if (loc.lat < minLat || loc.lat > maxLat || loc.lng < minLng || loc.lng > maxLng) {
        return false;
      }
      
      // Precise Haversine distance check
      const distance = this.haversineDistance(lat, lng, loc.lat, loc.lng);
      return distance <= radiusInMeters;
    }).map((row: any) => ({
      ...row.vendors,
      location: row.vendor_locations,
      stats: row.vendor_stats || { vendorId: row.vendors.id, totalScans: 0, uniqueScansEstimate: 0, returningScansEstimate: 0, totalFavorites: 0 }
    }));
    
    return filtered;
  }

  private haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  // Vendor Stats
  async getVendorStats(vendorId: number): Promise<VendorStats | undefined> {
    const [stats] = await db.select().from(vendorStats).where(eq(vendorStats.vendorId, vendorId));
    return stats;
  }

  async incrementScans(vendorId: number): Promise<void> {
    await db
      .update(vendorStats)
      .set({ 
        totalScans: sql`${vendorStats.totalScans} + 1`,
        uniqueScansEstimate: sql`${vendorStats.uniqueScansEstimate} + 1`
      })
      .where(eq(vendorStats.vendorId, vendorId));
  }

  async incrementFavorites(vendorId: number): Promise<void> {
    await db
      .update(vendorStats)
      .set({ totalFavorites: sql`${vendorStats.totalFavorites} + 1` })
      .where(eq(vendorStats.vendorId, vendorId));
  }

  async decrementFavorites(vendorId: number): Promise<void> {
    await db
      .update(vendorStats)
      .set({ totalFavorites: sql`${vendorStats.totalFavorites} - 1` })
      .where(eq(vendorStats.vendorId, vendorId));
  }

  // Scan Events
  async recordScan(scan: InsertScanEvent): Promise<ScanEvent> {
    // Check if this device has scanned this vendor before
    const existingScans = await db
      .select()
      .from(scanEvents)
      .where(
        and(
          eq(scanEvents.vendorId, scan.vendorId),
          eq(scanEvents.deviceFingerprint, scan.deviceFingerprint || '')
        )
      )
      .limit(1);
    
    const isReturningVisitor = existingScans.length > 0;
    
    const [event] = await db.insert(scanEvents).values(scan).returning();
    
    // Update stats with proper unique/returning tracking
    if (isReturningVisitor) {
      await db
        .update(vendorStats)
        .set({ 
          totalScans: sql`${vendorStats.totalScans} + 1`,
          returningScansEstimate: sql`${vendorStats.returningScansEstimate} + 1`
        })
        .where(eq(vendorStats.vendorId, scan.vendorId));
    } else {
      await db
        .update(vendorStats)
        .set({ 
          totalScans: sql`${vendorStats.totalScans} + 1`,
          uniqueScansEstimate: sql`${vendorStats.uniqueScansEstimate} + 1`
        })
        .where(eq(vendorStats.vendorId, scan.vendorId));
    }
    
    return event;
  }

  // Customer Favorites
  async addFavorite(favorite: InsertCustomerFavorite): Promise<CustomerFavorite> {
    const [newFavorite] = await db.insert(customerFavorites).values(favorite).returning();
    await this.incrementFavorites(favorite.vendorId);
    return newFavorite;
  }

  async removeFavorite(vendorId: number, deviceFingerprint: string): Promise<void> {
    await db.delete(customerFavorites).where(
      and(
        eq(customerFavorites.vendorId, vendorId),
        eq(customerFavorites.deviceFingerprint, deviceFingerprint)
      )
    );
    await this.decrementFavorites(vendorId);
  }

  async listFavorites(deviceFingerprint: string): Promise<Array<Vendor & { location?: VendorLocation }>> {
    const results = await db
      .select()
      .from(customerFavorites)
      .innerJoin(vendors, eq(customerFavorites.vendorId, vendors.id))
      .leftJoin(vendorLocations, and(
        eq(vendors.id, vendorLocations.vendorId),
        eq(vendorLocations.isCurrent, true)
      ))
      .where(eq(customerFavorites.deviceFingerprint, deviceFingerprint))
      .orderBy(desc(customerFavorites.createdAt));
    
    return results.map((row: any) => ({
      ...row.vendors,
      location: row.vendor_locations || undefined
    }));
  }

  // Events
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async listEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(desc(events.startTime));
  }

  // Event Check-ins
  async checkInToEvent(checkIn: InsertEventCheckIn): Promise<EventCheckIn> {
    const [newCheckIn] = await db.insert(eventCheckIns).values(checkIn).returning();
    return newCheckIn;
  }

  async checkOutFromEvent(id: number): Promise<void> {
    await db
      .update(eventCheckIns)
      .set({ checkedOutAt: new Date() })
      .where(eq(eventCheckIns.id, id));
  }

  // Vendor Invites
  async createVendorInvite(invite: InsertVendorInvite): Promise<VendorInvite> {
    const [newInvite] = await db.insert(vendorInvites).values(invite).returning();
    return newInvite;
  }

  // Invite Codes
  async createInviteCode(code: InsertInviteCode): Promise<InviteCode> {
    const [newCode] = await db.insert(inviteCodes).values(code).returning();
    return newCode;
  }

  async getInviteCode(code: string): Promise<InviteCode | undefined> {
    const [inviteCode] = await db.select().from(inviteCodes).where(eq(inviteCodes.code, code));
    return inviteCode;
  }

  async useInviteCode(code: string): Promise<void> {
    await db
      .update(inviteCodes)
      .set({ uses: sql`${inviteCodes.uses} + 1` })
      .where(eq(inviteCodes.code, code));
  }
}

export const storage = new DbStorage();
