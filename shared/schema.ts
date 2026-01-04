import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, doublePrecision, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Vendors (StreetSiders)
export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: varchar("category", { length: 50 }).notNull(), // 'Food & Drink', 'Pop-ups & Markets', 'Mobile Services'
  description: text("description").notNull(),
  shortDescription: varchar("short_description", { length: 255 }).notNull(),
  primaryPhotoUrl: text("primary_photo_url"),
  additionalPhotoUrls: text("additional_photo_urls").array().default(sql`ARRAY[]::text[]`),
  isActive: boolean("is_active").default(false).notNull(),
  city: varchar("city", { length: 100 }),
  isFoundingVendor: boolean("is_founding_vendor").default(false).notNull(),
  foundingPrice: integer("founding_price"), // in cents
  referralCode: varchar("referral_code", { length: 50 }).unique(),
  paymentTypes: text("payment_types").array().default(sql`ARRAY[]::text[]`),
  hours: text("hours"),
  instagram: varchar("instagram", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

// Vendor Current Location (one-to-one, tracks current location)
export const vendorLocations = pgTable("vendor_locations", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  label: varchar("label", { length: 255 }), // "Downtown, 4th & Congress"
  isCurrent: boolean("is_current").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertVendorLocationSchema = createInsertSchema(vendorLocations).omit({
  id: true,
  updatedAt: true,
});

export type InsertVendorLocation = z.infer<typeof insertVendorLocationSchema>;
export type VendorLocation = typeof vendorLocations.$inferSelect;

// Vendor Stats (aggregated metrics)
export const vendorStats = pgTable("vendor_stats", {
  vendorId: integer("vendor_id").primaryKey().references(() => vendors.id, { onDelete: "cascade" }),
  totalScans: integer("total_scans").default(0).notNull(),
  uniqueScansEstimate: integer("unique_scans_estimate").default(0).notNull(),
  returningScansEstimate: integer("returning_scans_estimate").default(0).notNull(),
  totalFavorites: integer("total_favorites").default(0).notNull(),
});

export const insertVendorStatsSchema = createInsertSchema(vendorStats);

export type InsertVendorStats = z.infer<typeof insertVendorStatsSchema>;
export type VendorStats = typeof vendorStats.$inferSelect;

// Scan Events (track QR scans)
export const scanEvents = pgTable("scan_events", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  deviceFingerprint: varchar("device_fingerprint", { length: 255 }),
  userId: varchar("user_id", { length: 255 }), // nullable, for logged-in users later
  source: varchar("source", { length: 50 }).default("qr").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertScanEventSchema = createInsertSchema(scanEvents).omit({
  id: true,
  timestamp: true,
});

export type InsertScanEvent = z.infer<typeof insertScanEventSchema>;
export type ScanEvent = typeof scanEvents.$inferSelect;

// Customer Favorites
export const customerFavorites = pgTable("customer_favorites", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  deviceFingerprint: varchar("device_fingerprint", { length: 255 }),
  userId: varchar("user_id", { length: 255 }), // nullable
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCustomerFavoriteSchema = createInsertSchema(customerFavorites).omit({
  id: true,
  createdAt: true,
});

export type InsertCustomerFavorite = z.infer<typeof insertCustomerFavoriteSchema>;
export type CustomerFavorite = typeof customerFavorites.$inferSelect;

// Events (flea markets, festivals)
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

// Event Check-ins (vendors checking into events)
export const eventCheckIns = pgTable("event_check_ins", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  checkedInAt: timestamp("checked_in_at").defaultNow().notNull(),
  checkedOutAt: timestamp("checked_out_at"),
});

export const insertEventCheckInSchema = createInsertSchema(eventCheckIns).omit({
  id: true,
  checkedInAt: true,
});

export type InsertEventCheckIn = z.infer<typeof insertEventCheckInSchema>;
export type EventCheckIn = typeof eventCheckIns.$inferSelect;

// Vendor Invites (vendor-to-vendor referrals)
export const vendorInvites = pgTable("vendor_invites", {
  id: serial("id").primaryKey(),
  inviterVendorId: integer("inviter_vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  inviteCodeUsed: varchar("invite_code_used", { length: 50 }),
  status: varchar("status", { length: 20 }).default("sent").notNull(), // 'sent', 'accepted'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertVendorInviteSchema = createInsertSchema(vendorInvites).omit({
  id: true,
  createdAt: true,
});

export type InsertVendorInvite = z.infer<typeof insertVendorInviteSchema>;
export type VendorInvite = typeof vendorInvites.$inferSelect;

// Invite Codes (Admin-managed)
export const inviteCodes = pgTable("invite_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  city: varchar("city", { length: 100 }),
  maxUses: integer("max_uses").default(1).notNull(),
  uses: integer("uses").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInviteCodeSchema = createInsertSchema(inviteCodes).omit({
  id: true,
  createdAt: true,
});

export type InsertInviteCode = z.infer<typeof insertInviteCodeSchema>;
export type InviteCode = typeof inviteCodes.$inferSelect;
