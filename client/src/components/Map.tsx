import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Vendor } from '@/lib/mockData';
import { useLocation } from 'wouter';
import { useTheme } from "next-themes";
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Locate, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import MarkerClusterGroup from 'react-leaflet-cluster';
import { cn } from "@/lib/utils";

// Icons setup (kept same)
const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const activeIcon = new Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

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

export default function Map({ vendors, center = [30.2672, -97.7431], zoom = 13, className, enableNearMe = false }: MapProps) {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [mapCenter, setMapCenter] = useState<[number, number]>(center);
  const [mapZoom, setMapZoom] = useState(zoom);
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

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
        },
        (error) => {
          console.error("Error getting location", error);
          setIsLocating(false);
          alert(t('map.permission'));
        }
      );
    } else {
      setIsLocating(false);
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <div className={cn("relative h-full w-full isolated", className)}>
      <MapContainer 
        center={mapCenter} 
        zoom={mapZoom} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%", borderRadius: "var(--radius-md)" }}
        className="z-0"
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={theme === 'dark' ? darkTiles : lightTiles}
        />
        
        <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={40}
        >
            {vendors.map((vendor) => (
            <Marker 
                key={vendor.id} 
                position={[vendor.location.lat, vendor.location.lng]}
                icon={vendor.isActive ? activeIcon : customIcon}
                eventHandlers={{
                    click: () => {
                        setLocation(`/v/${vendor.slug}`);
                    },
                }}
            >
                <Popup className="font-sans">
                <div className="text-sm font-bold">{vendor.name}</div>
                <div className="text-xs text-muted-foreground">{vendor.isActive ? t('status.open') : t('status.offline')}</div>
                </Popup>
            </Marker>
            ))}
        </MarkerClusterGroup>
        
        {userLocation && (
             <Marker position={userLocation} icon={customIcon}> {/* Ideally a distinct user icon */}
                 <Popup>You are here</Popup>
             </Marker>
        )}

      </MapContainer>

      {enableNearMe && (
        <div className="absolute bottom-4 left-0 right-0 z-[1000] flex justify-center pointer-events-none">
            <Button 
                onClick={handleNearMe} 
                disabled={isLocating}
                className="pointer-events-auto shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-full px-6"
            >
                {isLocating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Locate className="mr-2 h-4 w-4" />}
                {isLocating ? t('map.locating') : t('map.nearMe')}
            </Button>
        </div>
      )}
    </div>
  );
}
