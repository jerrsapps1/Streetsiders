import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css'; // We import this in index.html, but keeping here for reference
import { Vendor } from '@/lib/mockData';
import { useLocation } from 'wouter';

// Fix for default marker icon in React Leaflet
const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Active vendor icon (Green)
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
}

export default function Map({ vendors, center = [30.2672, -97.7431], zoom = 13, className }: MapProps) {
  const [, setLocation] = useLocation();

  return (
    <div className={className}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%", borderRadius: "var(--radius-md)" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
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
              <div className="text-xs text-muted-foreground">{vendor.isActive ? "Open Now" : "Offline"}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
