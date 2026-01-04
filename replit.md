# StreetSiders

A real-time vendor discovery platform for food trucks, pop-ups, and mobile businesses.

## Overview

StreetSiders helps customers find mobile street vendors in real-time. Vendors can "go live" at their current location, and customers can scan QR codes or use the map to discover them.

## Tech Stack

- **Frontend**: React + TypeScript, Vite, TailwindCSS, TanStack Query
- **Backend**: Node.js + Express
- **Database**: PostgreSQL with Drizzle ORM
- **Maps**: Leaflet with OpenStreetMap/CARTO tiles
- **UI**: Radix UI + shadcn/ui components

## Architecture

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── lib/            # API hooks, utilities, i18n
│   │   └── hooks/          # Custom React hooks
├── server/                 # Express backend
│   ├── routes.ts           # API route definitions
│   ├── storage.ts          # Database operations (Drizzle)
│   ├── db.ts               # Database connection
│   └── seed.ts             # Sample data seeder
└── shared/                 # Shared types
    └── schema.ts           # Drizzle schema + Zod types
```

## API Routes

### Vendors
- `GET /api/vendors` - List all vendors
- `GET /api/vendors/:slug` - Get vendor by slug with location/stats
- `GET /api/vendors/:id/by-id` - Get vendor by ID (dashboard)
- `POST /api/vendors` - Create vendor
- `PATCH /api/vendors/:id` - Update vendor
- `POST /api/vendors/:id/location` - Set vendor location (go live)
- `POST /api/vendors/:id/offline` - Go offline

### Map
- `GET /api/map/vendors?lat=X&lng=Y&radiusMiles=N` - Nearby active vendors

### Scans & Favorites
- `POST /api/scans` - Record QR scan (with device fingerprinting)
- `GET /api/favorites?deviceFingerprint=X` - List favorites
- `POST /api/favorites` - Add favorite
- `DELETE /api/favorites/:vendorId` - Remove favorite

### Invite Codes
- `POST /api/invite-codes` - Create invite code
- `GET /api/invite-codes/:code` - Validate code
- `POST /api/invite-codes/:code/use` - Use code

## Database Schema

- **vendors** - Vendor profiles with name, description, photos, category
- **vendor_locations** - Current/historical locations with lat/lng
- **vendor_stats** - Aggregated metrics (scans, favorites, returning visitors)
- **scan_events** - Individual QR scan records with device fingerprints
- **customer_favorites** - Anonymous favorites by device fingerprint
- **invite_codes** - Admin-managed invite codes with usage limits
- **vendor_invites** - Referral tracking between vendors
- **events** - Flea markets, festivals
- **event_check_ins** - Vendor check-ins at events

## Features

- Bilingual support (EN/ES)
- Dark mode by default
- Geolocation-driven map with clustering
- Device fingerprinting for anonymous favorites/scan tracking
- PWA-friendly architecture

## Development

```bash
npm run dev          # Start development server
npm run db:push      # Push schema to database
tsx server/seed.ts   # Seed sample data
```

## Recent Changes

- **2026-01-04**: Map UX redesign complete
  - Refactored /map-view to NOT auto-request geolocation on load
  - Added "Find Near Me" CTA card with manual geolocation trigger
  - City search fallback when geolocation denied/fails
  - Radius selector: 5/10/25 miles
  - "No StreetSiders live near you" message when no vendors found
  - "Directions" button opens Google Maps navigation
  - API returns minimal DTO for map vendors (id, name, slug, lat, lng, stats)
  - Bounding box prefilter + Haversine for distance calculations
  - Fixed nested anchor HTML issues in Layout and Footer components
  
- **2026-01-04**: Full-stack implementation complete
  - PostgreSQL database with comprehensive schema
  - Express API with 15+ routes
  - Dashboard uses real API calls for vendor management
  - Scan tracking with unique/returning visitor deduplication
  - Invite code API routes implemented

## Next Steps (Pending)

- Improve geolocation detection for more environments
- Add more vendor seed data in different cities
- Vendor profile page enhancements
