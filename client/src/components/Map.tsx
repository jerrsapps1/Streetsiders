import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, DivIcon, LatLngExpression, LatLngBoundsExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Vendor } from '@/lib/mockData';
import { useLocation } from 'wouter';
import { useTheme } from "next-themes";
import { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Locate, Loader2, Search, Map as MapIcon, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import MarkerClusterGroup from 'react-leaflet-cluster';
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

interface MapProps {
  vendors: Vendor[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  enableNearMe?: boolean;
}

// Component to handle map center changes programmatically
function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// Custom DivIcon for high visibility
const createCustomIcon = (isActive: boolean, isSelected: boolean) => {
  return new DivIcon({
    className: 'custom-marker-icon',
    html: `<div class="marker-pin ${isActive ? 'active' : ''} ${isSelected ? 'selected' : ''}"></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

const userIcon = new DivIcon({
  className: 'custom-marker-icon',
  html: `<div style="width: 20px; height: 20px; background: #4285F4; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 0 10px rgba(66, 133, 244, 0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});


export default function Map({ vendors, center = [30.2672, -97.7431], zoom = 13, className, enableNearMe = false }: MapProps) {
  const [location, setLocation] = useLocation();
  const { theme } = useTheme();
  const { t } = useTranslation();
  
  // State
  const [mapCenter, setMapCenter] = useState<[number, number]>(center);
  const [mapZoom, setMapZoom] = useState(zoom);
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [hasLocatedUser, setHasLocatedUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  // Filter vendors based on active status and location (mock backend logic)
  const displayedVendors = useMemo(() => {
    // In a real app, this filtering would happen on the backend based on viewport/radius
    // For now, we simulate "only active vendors near me" by filtering all mock vendors
    // If we haven't located the user yet, we show all active vendors for the map landing experience
    // Once located, we could technically filter by distance here, but showing all active on map is fine for MVP
    return vendors.filter(v => v.isActive && v.location);
  }, [vendors, hasLocatedUser]);

  // CartoDB styles for high contrast dark/light
  const lightTiles = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const darkTiles = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  const handleNearMe = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(newCenter);
          setUserLocation(newCenter);
          setMapZoom(15);
          setIsLocating(false);
          setHasLocatedUser(true);
        },
        (error) => {
          console.error("Error getting location", error);
          setIsLocating(false);
          // Fallback to search if location denied
          setShowSearch(true); 
          // Don't alert, just show UI
        }
      );
    } else {
      setIsLocating(false);
      setShowSearch(true);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      // Mock search functionality - in real app would geocode the city string
      if (searchQuery.toLowerCase().includes("austin")) {
          setMapCenter([30.2672, -97.7431]);
          setMapZoom(14);
          setHasLocatedUser(true); // Treat manual search as "located" context
      } else {
          alert("For this MVP, try searching 'Austin'");
      }
  }

  const selectedVendor = displayedVendors.find(v => v.id === selectedVendorId);

  return (
    <div className={cn("relative h-full w-full isolated flex flex-col", className)}>
      
      {/* 4. Find Near Me / Search Overlay */}
      {enableNearMe && !hasLocatedUser && (
        <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-col gap-2 pointer-events-none">
            {!showSearch ? (
                <Card className="pointer-events-auto shadow-xl border-2 border-primary/20 bg-background/95 backdrop-blur">
                    <CardContent className="p-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full text-primary">
                                <MapIcon className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg leading-tight">Find StreetSiders near you</h3>
                                <p className="text-sm text-muted-foreground">See who's live right now.</p>
                            </div>
                        </div>
                        <div className="grid gap-2">
                             <Button 
                                size="lg" 
                                onClick={handleNearMe} 
                                disabled={isLocating}
                                className="w-full font-bold text-base shadow-md"
                            >
                                {isLocating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Locate className="mr-2 h-4 w-4" />}
                                {isLocating ? t('map.locating') : t('map.nearMe')}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setShowSearch(true)}>
                                Search a city instead
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card className="pointer-events-auto shadow-xl bg-background/95 backdrop-blur">
                     <CardContent className="p-2">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <Input 
                                placeholder="Search city or neighborhood..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-background"
                                autoFocus
                            />
                            <Button type="submit" size="icon">
                                <Search className="h-4 w-4" />
                            </Button>
                            <Button type="button" variant="ghost" size="icon" onClick={() => setShowSearch(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </form>
                     </CardContent>
                </Card>
            )}
        </div>
      )}

      {/* Map Container */}
      <div className="flex-1 relative z-0 min-h-0">
          <MapContainer 
            center={mapCenter} 
            zoom={mapZoom} 
            scrollWheelZoom={true} 
            style={{ height: "100%", width: "100%", borderRadius: "var(--radius-md)" }}
            zoomControl={false}
          >
            <ChangeView center={mapCenter} zoom={mapZoom} />
            
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url={theme === 'dark' ? darkTiles : lightTiles}
            />
            
            <MarkerClusterGroup
                chunkedLoading
                maxClusterRadius={40}
                spiderfyOnMaxZoom={true}
            >
                {displayedVendors.map((vendor) => (
                <Marker 
                    key={vendor.id} 
                    position={[vendor.location.lat, vendor.location.lng]}
                    icon={createCustomIcon(vendor.isActive, vendor.id === selectedVendorId)}
                    eventHandlers={{
                        click: () => {
                            setSelectedVendorId(vendor.id);
                            // Don't navigate yet, show bottom sheet first on mobile logic
                        },
                    }}
                >
                    {/* We don't use standard popup anymore for the main map view flow, we use the bottom sheet/list */}
                </Marker>
                ))}
            </MarkerClusterGroup>
            
            {userLocation && (
                <Marker position={userLocation} icon={userIcon}>
                    <Popup>You are here</Popup>
                </Marker>
            )}

          </MapContainer>
      </div>

        {/* 6. List View / Bottom Sheet */}
        {/* If we have located the user (active browsing mode), show the list or selected vendor */}
        {hasLocatedUser && (
            <div className="h-[40vh] md:h-full md:w-80 md:absolute md:top-4 md:right-4 md:bottom-4 md:z-[500] pointer-events-none flex flex-col justify-end md:justify-start">
                 
                 {/* Vendor List (Bottom Sheet style on Mobile, Sidebar on Desktop) */}
                 <Card className="pointer-events-auto shadow-[0_-4px_20px_rgba(0,0,0,0.1)] md:shadow-xl rounded-t-xl md:rounded-xl border-t md:border overflow-hidden flex flex-col max-h-full bg-background/95 backdrop-blur">
                    
                    {selectedVendor ? (
                        // Selected Vendor View
                        <div className="flex flex-col h-full">
                            <div className="relative h-32 bg-muted shrink-0">
                                <img src={selectedVendor.primaryPhoto} className="w-full h-full object-cover" />
                                <Button 
                                    variant="secondary" 
                                    size="icon" 
                                    className="absolute top-2 right-2 rounded-full h-8 w-8 bg-black/50 text-white hover:bg-black/70 border-none"
                                    onClick={() => setSelectedVendorId(null)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="p-4 flex-1 overflow-y-auto">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-display font-bold text-xl">{selectedVendor.name}</h3>
                                    <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Open</span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-4">{selectedVendor.shortDescription}</p>
                                
                                <div className="grid grid-cols-2 gap-2">
                                    <Button className="w-full" onClick={() => setLocation(`/v/${selectedVendor.slug}`)}>
                                        View Profile
                                    </Button>
                                    <Button variant="outline" className="w-full">
                                        Directions
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // List of Nearby Vendors
                        <div className="flex flex-col h-full">
                            <div className="p-3 border-b bg-muted/30">
                                <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Nearby</h3>
                            </div>
                            <div className="overflow-y-auto p-2 space-y-2">
                                {displayedVendors.map(vendor => (
                                    <div 
                                        key={vendor.id}
                                        onClick={() => {
                                            setSelectedVendorId(vendor.id);
                                            setMapCenter([vendor.location.lat, vendor.location.lng]);
                                            setMapZoom(16);
                                        }}
                                        className="flex gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                                    >
                                        <div className="h-16 w-16 rounded-md bg-muted overflow-hidden shrink-0">
                                            <img src={vendor.primaryPhoto} className="h-full w-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold truncate">{vendor.name}</h4>
                                            <p className="text-xs text-muted-foreground truncate">{vendor.shortDescription}</p>
                                            <div className="flex items-center mt-1 gap-2">
                                                <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 py-0.5 rounded border border-green-100">Open Now</span>
                                                <span className="text-[10px] text-muted-foreground">0.2 mi</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                 </Card>
            </div>
        )}

    </div>
  );
}
