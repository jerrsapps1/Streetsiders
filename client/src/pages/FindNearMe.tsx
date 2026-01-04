import { useState, useEffect, useCallback } from "react";
import Layout from "@/components/Layout";
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { DivIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocation } from 'wouter';
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Locate, Loader2, Search, MapPin, X, Navigation } from "lucide-react";
import { useTranslation } from "react-i18next";
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNearbyVendors, MapVendor } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type MapState = 'initial' | 'locating' | 'located' | 'denied' | 'searching';
type RadiusMiles = 5 | 10 | 25;

const LAUNCH_CITY_CENTER: [number, number] = [30.2672, -97.7431];
const LAUNCH_CITY_NAME = "Austin, TX";

function MapCenterController({ center, zoom, shouldCenter }: { center: [number, number]; zoom: number; shouldCenter: boolean }) {
  const map = useMap();
  
  useEffect(() => {
    if (shouldCenter && map) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, shouldCenter, map]);
  
  return null;
}

const createVendorIcon = (isSelected: boolean) => {
  return new DivIcon({
    className: 'custom-marker-icon',
    html: `<div style="
      width: ${isSelected ? 44 : 36}px; 
      height: ${isSelected ? 44 : 36}px; 
      background: ${isSelected ? '#dc2626' : '#b91c1c'}; 
      border: 3px solid white; 
      border-radius: 50% 50% 50% 0; 
      transform: rotate(-45deg);
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    "><div style="
      transform: rotate(45deg);
      color: white;
      font-size: ${isSelected ? 16 : 14}px;
    ">🍴</div></div>`,
    iconSize: [isSelected ? 44 : 36, isSelected ? 44 : 36],
    iconAnchor: [isSelected ? 22 : 18, isSelected ? 44 : 36],
    popupAnchor: [0, -36]
  });
};

const userLocationIcon = new DivIcon({
  className: 'user-location-marker',
  html: `<div style="
    width: 24px; 
    height: 24px; 
    background: #3b82f6; 
    border: 4px solid white; 
    border-radius: 50%; 
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.25), 0 2px 8px rgba(0,0,0,0.2);
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export default function FindNearMe() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const { t } = useTranslation();
  
  const [mapState, setMapState] = useState<MapState>('initial');
  const [mapCenter, setMapCenter] = useState<[number, number]>(LAUNCH_CITY_CENTER);
  const [mapZoom, setMapZoom] = useState(12);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [shouldCenterMap, setShouldCenterMap] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState<number | null>(null);
  const [radiusMiles, setRadiusMiles] = useState<RadiusMiles>(10);
  const [mapReady, setMapReady] = useState(false);

  const queryLat = userLocation?.[0];
  const queryLng = userLocation?.[1];
  
  const { data: nearbyVendors = [], isLoading, isFetched } = useNearbyVendors(
    queryLat,
    queryLng,
    radiusMiles
  );

  const selectedVendor = nearbyVendors.find(v => v.id === selectedVendorId);

  const lightTiles = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const darkTiles = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  const handleFindNearMe = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setMapState('denied');
      return;
    }
    
    setMapState('locating');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        setUserLocation(coords);
        setMapCenter(coords);
        setMapZoom(14);
        setShouldCenterMap(true);
        setMapState('located');
      },
      (error) => {
        console.log("Geolocation error:", error.message);
        setMapState('denied');
      },
      { 
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }, []);

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    const query = searchQuery.toLowerCase().trim();
    let coords: [number, number] = LAUNCH_CITY_CENTER;
    let zoom = 13;
    
    if (query.includes("austin")) {
      coords = [30.2672, -97.7431];
    } else if (query.includes("houston")) {
      coords = [29.7604, -95.3698];
    } else if (query.includes("dallas")) {
      coords = [32.7767, -96.7970];
    } else if (query.includes("san antonio")) {
      coords = [29.4241, -98.4936];
    } else if (query.includes("new york") || query.includes("nyc")) {
      coords = [40.7128, -74.0060];
    } else if (query.includes("los angeles") || query.includes("la")) {
      coords = [34.0522, -118.2437];
    } else if (query.includes("chicago")) {
      coords = [41.8781, -87.6298];
    }
    
    setUserLocation(coords);
    setMapCenter(coords);
    setMapZoom(zoom);
    setShouldCenterMap(true);
    setMapState('located');
    setSearchQuery("");
  };

  const handleShowDefaultCity = () => {
    setUserLocation(LAUNCH_CITY_CENTER);
    setMapCenter(LAUNCH_CITY_CENTER);
    setMapZoom(13);
    setShouldCenterMap(true);
    setMapState('located');
  };

  useEffect(() => {
    if (shouldCenterMap) {
      const timer = setTimeout(() => setShouldCenterMap(false), 500);
      return () => clearTimeout(timer);
    }
  }, [shouldCenterMap]);

  const showNoVendorsMessage = mapState === 'located' && isFetched && nearbyVendors.length === 0;

  return (
    <Layout className="px-0 py-0 max-w-none flex flex-col h-[100dvh] overflow-hidden">
      <style>{`
        .leaflet-container { font-family: inherit; }
        .user-location-marker { z-index: 1000 !important; }
      `}</style>
      
      {mapState === 'initial' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-md pointer-events-auto">
          <Card className="shadow-xl bg-background/95 backdrop-blur border-2">
            <CardHeader className="pb-3 text-center">
              <CardTitle className="font-display text-xl">Find StreetSiders near you</CardTitle>
              <CardDescription>
                Use your location to show vendors that are live right now.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleFindNearMe}
                data-testid="button-find-near-me"
              >
                <Locate className="mr-2 h-5 w-5" />
                Find Near Me
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setMapState('searching')}
                data-testid="button-search-city"
              >
                <Search className="mr-2 h-4 w-4" />
                Search a city
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {mapState === 'locating' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-md pointer-events-auto">
          <Card className="shadow-xl bg-background/95 backdrop-blur">
            <CardContent className="py-6 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
              <p className="text-sm text-muted-foreground">Finding your location...</p>
            </CardContent>
          </Card>
        </div>
      )}

      {(mapState === 'denied' || mapState === 'searching') && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-md pointer-events-auto">
          <Card className="shadow-xl bg-background/95 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-lg">
                {mapState === 'denied' ? "Location unavailable" : "Search a city"}
              </CardTitle>
              {mapState === 'denied' && (
                <CardDescription>
                  We couldn't access your location. Search for a city instead.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleCitySearch} className="flex gap-2">
                <Input 
                  placeholder="Enter city name..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background"
                  autoFocus
                  data-testid="input-city-search"
                />
                <Button type="submit" size="icon" data-testid="button-search-submit">
                  <Search className="h-4 w-4" />
                </Button>
              </form>
              <Button 
                variant="ghost" 
                className="w-full text-sm"
                onClick={handleShowDefaultCity}
                data-testid="button-show-austin"
              >
                Show me {LAUNCH_CITY_NAME} (demo)
              </Button>
              {mapState === 'searching' && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="w-full"
                  onClick={() => setMapState('initial')}
                >
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {mapState === 'located' && (
        <div className="absolute top-4 left-4 z-[1000] flex gap-2 pointer-events-auto">
          <Select value={String(radiusMiles)} onValueChange={(v) => setRadiusMiles(Number(v) as RadiusMiles)}>
            <SelectTrigger className="w-[130px] bg-background/95 backdrop-blur shadow-lg" data-testid="select-radius">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 miles</SelectItem>
              <SelectItem value="10">10 miles</SelectItem>
              <SelectItem value="25">25 miles</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            variant="secondary" 
            size="icon"
            className="bg-background/95 backdrop-blur shadow-lg"
            onClick={handleFindNearMe}
            data-testid="button-relocate"
          >
            <Locate className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="flex-1 relative z-0">
        <MapContainer 
          center={mapCenter} 
          zoom={mapZoom} 
          scrollWheelZoom={true} 
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
          whenReady={() => setMapReady(true)}
        >
          <MapCenterController center={mapCenter} zoom={mapZoom} shouldCenter={shouldCenterMap && mapReady} />
          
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
                position={[vendor.lat, vendor.lng]}
                icon={createVendorIcon(vendor.id === selectedVendorId)}
                eventHandlers={{
                  click: () => setSelectedVendorId(vendor.id),
                }}
              />
            ))}
          </MarkerClusterGroup>
          
          {userLocation && (
            <Marker position={userLocation} icon={userLocationIcon}>
              <Popup>You are here</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {showNoVendorsMessage && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-md pointer-events-auto">
          <Card className="shadow-xl bg-background/95 backdrop-blur border-orange-200 dark:border-orange-900">
            <CardContent className="py-4 text-center">
              <MapPin className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <p className="font-medium mb-1">No StreetSiders live near you right now</p>
              <p className="text-sm text-muted-foreground mb-3">
                Try increasing the search radius or check back later.
              </p>
              <div className="flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => setRadiusMiles(25)} data-testid="button-expand-radius">
                  Try 25 miles
                </Button>
                <Button variant="outline" size="sm" onClick={handleShowDefaultCity} data-testid="button-view-demo">
                  View {LAUNCH_CITY_NAME}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {mapState === 'located' && nearbyVendors.length > 0 && (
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
                    <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Live</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{selectedVendor.shortDescription}</p>
                  {selectedVendor.locationLabel && (
                    <p className="text-xs text-muted-foreground mb-4 flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {selectedVendor.locationLabel}
                    </p>
                  )}
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Button className="w-full" onClick={() => setLocation(`/v/${selectedVendor.slug}`)} data-testid={`button-view-profile-${selectedVendor.id}`}>
                      View Profile
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedVendor.lat},${selectedVendor.lng}`;
                        window.open(url, '_blank');
                      }}
                      data-testid={`button-directions-${selectedVendor.id}`}
                    >
                      <Navigation className="h-4 w-4 mr-1" />
                      Directions
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">
                    {isLoading ? "Loading..." : `${nearbyVendors.length} Live Now`}
                  </h3>
                </div>
                <div className="overflow-y-auto p-2 space-y-2 flex-1">
                  {nearbyVendors.map(vendor => (
                    <div 
                      key={vendor.id}
                      onClick={() => {
                        setSelectedVendorId(vendor.id);
                        setMapCenter([vendor.lat, vendor.lng]);
                        setMapZoom(16);
                        setShouldCenterMap(true);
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
                          <span className="text-[10px] font-medium text-green-600 bg-green-50 dark:bg-green-900/30 px-1.5 py-0.5 rounded border border-green-100 dark:border-green-800">Live</span>
                          {vendor.locationLabel && (
                            <span className="text-[10px] text-muted-foreground truncate">{vendor.locationLabel}</span>
                          )}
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
    </Layout>
  );
}
