import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDeviceFingerprint } from "./fingerprint";

export type Vendor = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  shortDescription: string;
  primaryPhotoUrl: string | null;
  additionalPhotoUrls: string[];
  isActive: boolean;
  city: string | null;
  isFoundingVendor: boolean;
  foundingPrice: number | null;
  referralCode: string | null;
  paymentTypes: string[];
  hours: string | null;
  instagram: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VendorLocation = {
  id: number;
  vendorId: number;
  lat: number;
  lng: number;
  label: string | null;
  isCurrent: boolean;
  updatedAt: string;
};

export type VendorStats = {
  vendorId: number;
  totalScans: number;
  uniqueScansEstimate: number;
  returningScansEstimate: number;
  totalFavorites: number;
};

export type VendorWithDetails = Vendor & {
  location?: VendorLocation;
  stats?: VendorStats;
};

// API endpoints
async function fetchJSON(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message);
  }
  return res.json();
}

// Vendors
export function useVendors() {
  return useQuery<Vendor[]>({
    queryKey: ["vendors"],
    queryFn: () => fetchJSON("/api/vendors"),
  });
}

export function useVendor(slug: string) {
  return useQuery<VendorWithDetails>({
    queryKey: ["vendor", slug],
    queryFn: () => fetchJSON(`/api/vendors/${slug}`),
    enabled: !!slug,
  });
}

// Map vendor DTO (minimal fields returned by /api/map/vendors)
export type MapVendor = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  shortDescription: string;
  primaryPhotoUrl: string | null;
  lat: number;
  lng: number;
  locationLabel: string | null;
  updatedAt: string;
  stats: {
    totalScans: number;
    totalFavorites: number;
  };
};

// Map
export function useNearbyVendors(lat?: number, lng?: number, radiusMiles: 5 | 10 | 25 = 10) {
  return useQuery<MapVendor[]>({
    queryKey: ["map-vendors", lat, lng, radiusMiles],
    queryFn: () => fetchJSON(`/api/map/vendors?lat=${lat}&lng=${lng}&radiusMiles=${radiusMiles}`),
    enabled: !!lat && !!lng,
  });
}

// Favorites
export function useFavorites() {
  const deviceFingerprint = getDeviceFingerprint();
  
  return useQuery<Array<Vendor & { location?: VendorLocation }>>({
    queryKey: ["favorites", deviceFingerprint],
    queryFn: () => fetchJSON(`/api/favorites?deviceFingerprint=${deviceFingerprint}`),
  });
}

export function useAddFavorite() {
  const queryClient = useQueryClient();
  const deviceFingerprint = getDeviceFingerprint();
  
  return useMutation({
    mutationFn: (vendorId: number) => 
      fetchJSON("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, deviceFingerprint }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  const deviceFingerprint = getDeviceFingerprint();
  
  return useMutation({
    mutationFn: (vendorId: number) => 
      fetchJSON(`/api/favorites/${vendorId}?deviceFingerprint=${deviceFingerprint}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
}

// Scans
export function useRecordScan() {
  const deviceFingerprint = getDeviceFingerprint();
  
  return useMutation({
    mutationFn: (vendorId: number) => 
      fetchJSON("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, deviceFingerprint, source: "qr" }),
      }),
  });
}

// Vendor mutations (for vendor dashboard)
export function useUpdateVendor() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Vendor> }) => 
      fetchJSON(`/api/vendors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
  });
}

export function useSetVendorLocation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ vendorId, lat, lng, label }: { vendorId: number; lat: number; lng: number; label?: string }) => 
      fetchJSON(`/api/vendors/${vendorId}/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lng, label }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      queryClient.invalidateQueries({ queryKey: ["vendor"] });
      queryClient.invalidateQueries({ queryKey: ["map-vendors"] });
    },
  });
}

export function useGoOffline() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (vendorId: number) => 
      fetchJSON(`/api/vendors/${vendorId}/offline`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      queryClient.invalidateQueries({ queryKey: ["vendor"] });
      queryClient.invalidateQueries({ queryKey: ["map-vendors"] });
    },
  });
}
