import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { DivIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocation } from 'wouter';
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Locate, Loader2, Search, Map as MapIcon, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import MarkerClusterGroup from 'react-leaflet-cluster';
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useNearbyVendors } from "@/lib/api";

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const createCustomIcon = (isSelected: boolean) => {
  return new DivIcon({
    className: 'custom-marker-icon',
    html: `<div class="marker-pin active ${isSelected ? 'selected' : ''}"></div>`,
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

export default function FindNearMe() {
  const [locationPath, setLocation] = useLocation();
  const { theme } = useTheme();
  const { t } = useTranslation();
  
  // Default to Austin, TX
  const defaultCenter: [number, number] = [30.2672, -97.7431];
  
  const [mapCenter, setMapCenter] = useState<[number, number]>(defaultCenter);
  const [mapZoom, setMapZoom] = useState(13);
  const [isLocating, setIsLocating] = useState(true); // Start locating immediately
  const [userLocation, setUserLocation] = useState<[number, number]>(defaultCenter); // Default to Austin
  const [hasLocatedUser, setHasLocatedUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState<number | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  // Auto-locate on mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter: [number, number] = [position.coords.latitude, position.coords.longitude];
          setMapCenter(newCenter);
          setUserLocation(newCenter);
          setMapZoom(14);
          setIsLocating(false);
          setHasLocatedUser(true);
        },
        (error) => {
          console.log("Geolocation denied, using default Austin location");
          // Use Austin as fallback
          setUserLocation(defaultCenter);
          setIsLocating(false);
          setHasLocatedUser(true);
        },
        { timeout: 5000 }
      );
    } else {
      // No geolocation, use default
      setUserLocation(defaultCenter);
      setIsLocating(false);
      setHasLocatedUser(true);
    }
  }, []);

  // Query nearby vendors - use large radius (500 miles) to find vendors for demo
  // In production, this would be smaller (e.g., 10-25 miles)
  const { data: nearbyVendors = [], isLoading } = useNearbyVendors(
    userLocation[0],
    userLocation[1],
    500 // Large radius to ensure demo vendors in Austin are always visible
  );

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
          setShowSearch(true);
        }
      );
    } else {
      setIsLocating(false);
      setShowSearch(true);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.toLowerCase().includes("austin")) {
      const austinCenter: [number, number] = [30.2672, -97.7431];
      setMapCenter(austinCenter);
      setUserLocation(austinCenter);
      setMapZoom(14);
      setHasLocatedUser(true);
    } else {
      alert("For this MVP, try searching 'Austin'");
    }
  };

  const selectedVendor = nearbyVendors.find(v => v.id === selectedVendorId);

  return (
    <Layout className="px-0 py-0 max-w-none">
      <div className="relative flex flex-col" style={{ height: 'calc(100vh - 60px)' }}>
        
        {isLocating && (
          <div className="absolute top-4 left-4 right-4 z-[1000] flex justify-center pointer-events-none">
            <Card className="pointer-events-auto shadow-xl bg-background/95 backdrop-blur px-6 py-3">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="font-medium">Finding your location...</span>
              </div>
            </Card>
          </div>
        )}
        
        {!hasLocatedUser && !isLocating && (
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
                      data-testid="button-near-me"
                    >
                      {isLocating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Locate className="mr-2 h-4 w-4" />}
                      {isLocating ? t('map.locating') : t('map.nearMe')}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowSearch(true)} data-testid="button-search-city">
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
                      data-testid="input-city-search"
                    />
                    <Button type="submit" size="icon" data-testid="button-search-submit">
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

        <div className="flex-1 relative z-0">
          <MapContainer 
            center={mapCenter} 
            zoom={mapZoom} 
            scrollWheelZoom={true} 
            style={{ height: "100%", width: "100%" }}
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
              {nearbyVendors.map((vendor) => (
                <Marker 
                  key={vendor.id} 
                  position={[vendor.location.lat, vendor.location.lng]}
                  icon={createCustomIcon(vendor.id === selectedVendorId)}
                  eventHandlers={{
                    click: () => setSelectedVendorId(vendor.id),
                  }}
                />
              ))}
            </MarkerClusterGroup>
            
            {userLocation && (
              <Marker position={userLocation} icon={userIcon}>
                <Popup>You are here</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {hasLocatedUser && (
          <div className="h-[40vh] md:h-full md:w-80 md:absolute md:top-4 md:right-4 md:bottom-4 md:z-[500] pointer-events-none flex flex-col justify-end md:justify-start">
            <Card className="pointer-events-auto shadow-[0_-4px_20px_rgba(0,0,0,0.1)] md:shadow-xl rounded-t-xl md:rounded-xl border-t md:border overflow-hidden flex flex-col max-h-full bg-background/95 backdrop-blur">
              {selectedVendor ? (
                <div className="flex flex-col h-full">
                  <div className="relative h-32 bg-muted shrink-0">
                    {selectedVendor.primaryPhotoUrl && (
                      <img src={selectedVendor.primaryPhotoUrl} className="w-full h-full object-cover" alt={selectedVendor.name} />
                    )}
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      className="absolute top-2 right-2 rounded-full h-8 w-8 bg-black/50 text-white hover:bg-black/70 border-none"
                      onClick={() => setSelectedVendorId(null)}
                      data-testid="button-close-vendor"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="p-4 flex-1 overflow-y-auto">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-display font-bold text-xl" data-testid={`text-vendor-name-${selectedVendor.id}`}>{selectedVendor.name}</h3>
                      <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Open</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{selectedVendor.shortDescription}</p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <Button className="w-full" onClick={() => setLocation(`/v/${selectedVendor.slug}`)} data-testid={`button-view-profile-${selectedVendor.id}`}>
                        View Profile
                      </Button>
                      <Button variant="outline" className="w-full">
                        Directions
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col h-full">
                  <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">
                      {isLoading ? "Loading..." : `${nearbyVendors.length} Live`}
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs h-7"
                      onClick={() => {
                        const austinCenter: [number, number] = [30.2672, -97.7431];
                        setMapCenter(austinCenter);
                        setMapZoom(14);
                      }}
                      data-testid="button-jump-austin"
                    >
                      <MapIcon className="h-3 w-3 mr-1" /> Austin, TX
                    </Button>
                  </div>
                  {nearbyVendors.length > 0 && (
                    <div className="px-2 py-1.5 bg-blue-50 text-blue-700 text-xs border-b border-blue-100">
                      Demo vendors are in Austin, TX. Tap "Austin, TX" to jump there.
                    </div>
                  )}
                  <div className="overflow-y-auto p-2 space-y-2 flex-1">
                    {nearbyVendors.map(vendor => (
                      <div 
                        key={vendor.id}
                        onClick={() => {
                          setSelectedVendorId(vendor.id);
                          setMapCenter([vendor.location.lat, vendor.location.lng]);
                          setMapZoom(16);
                        }}
                        className="flex gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        data-testid={`card-vendor-${vendor.id}`}
                      >
                        <div className="h-16 w-16 rounded-md bg-muted overflow-hidden shrink-0">
                          {vendor.primaryPhotoUrl && (
                            <img src={vendor.primaryPhotoUrl} className="h-full w-full object-cover" alt={vendor.name} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold truncate">{vendor.name}</h4>
                          <p className="text-xs text-muted-foreground truncate">{vendor.shortDescription}</p>
                          <div className="flex items-center mt-1 gap-2">
                            <span className="text-[10px] font-medium text-green-600 bg-green-50 px-1.5 py-0.5 rounded border border-green-100">Open Now</span>
                            <span className="text-[10px] text-muted-foreground">{vendor.location.label}</span>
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
    </Layout>
  );
}
