import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useVendor, useAddFavorite, useRemoveFavorite, useFavorites, useRecordScan } from "@/lib/api";
import { MapPin, Heart, Instagram, Clock, CreditCard, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import Map from "@/components/Map";
import { MOCK_VENDORS } from "@/lib/mockData";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

function ArrowLeftIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
    </svg>
  );
}

export default function VendorProfile() {
  const [, params] = useRoute("/v/:slug");
  const slug = params?.slug || "";
  
  const { data: vendor, isLoading } = useVendor(slug);
  const { data: favorites = [] } = useFavorites();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  const recordScan = useRecordScan();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Record QR scan when vendor profile is viewed
    if (vendor && vendor.id) {
      recordScan.mutate(vendor.id);
    }
  }, [slug, vendor?.id]);

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </Layout>
    );
  }

  if (!vendor) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="font-display text-2xl">Vendor not found</h2>
          <Button className="mt-4" onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </Layout>
    );
  }

  const isFav = favorites.some(f => f.id === vendor.id);

  const handleFavorite = () => {
    if (isFav) {
      removeFavorite.mutate(vendor.id);
    } else {
      addFavorite.mutate(vendor.id, {
        onSuccess: () => {
          toast({
            title: "Saved to Favorites",
            description: `You'll be able to find ${vendor.name} easily now.`,
            className: "bg-primary text-white border-none"
          });
        }
      });
    }
  };

  // For the mini map, we need vendor data in the old format
  const vendorForMap = vendor.location ? [{
    id: String(vendor.id),
    name: vendor.name,
    slug: vendor.slug,
    category: vendor.category as any,
    description: vendor.description,
    shortDescription: vendor.shortDescription,
    primaryPhoto: vendor.primaryPhotoUrl || "",
    additionalPhotos: vendor.additionalPhotoUrls || [],
    isActive: vendor.isActive,
    location: { 
      lat: vendor.location.lat, 
      lng: vendor.location.lng, 
      label: vendor.location.label || "",
      lastUpdated: new Date(vendor.location.updatedAt).toLocaleString()
    },
    stats: { 
      visits: vendor.stats?.totalScans || 0, 
      favorites: vendor.stats?.totalFavorites || 0, 
      returning: vendor.stats?.returningScansEstimate || 0 
    },
    paymentTypes: vendor.paymentTypes || [],
    hours: vendor.hours || "",
    instagram: vendor.instagram || ""
  }] : [];

  return (
    <div className="min-h-screen bg-background font-sans pb-20">
      <div className="relative h-[40vh] w-full bg-gray-200">
        {vendor.primaryPhotoUrl && (
          <img 
            src={vendor.primaryPhotoUrl} 
            alt={vendor.name} 
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90"></div>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-white">
          <div className="container max-w-md mx-auto">
            <Badge variant={vendor.isActive ? "default" : "secondary"} className={cn("mb-2 border-none", vendor.isActive ? "bg-green-500 hover:bg-green-600" : "bg-gray-500/50 backdrop-blur text-white")}>
              {vendor.isActive ? "Open Now" : "Offline"}
            </Badge>
            <h1 className="text-3xl md:text-4xl font-display font-bold leading-tight mb-1" data-testid="text-vendor-name">{vendor.name}</h1>
            <p className="text-white/80 text-lg font-medium">{vendor.shortDescription}</p>
          </div>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-4 left-4 text-white hover:bg-white/20 rounded-full"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeftIcon className="h-6 w-6" />
        </Button>
      </div>

      <div className="container max-w-md mx-auto px-4 -mt-6 relative z-10 space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" className="h-14 text-base font-bold bg-white text-foreground hover:bg-gray-50 border shadow-md rounded-xl gap-2" data-testid="button-directions">
            <Navigation className="h-5 w-5 text-blue-600" /> Directions
          </Button>
          <Button size="lg" className="h-14 text-base font-bold bg-white text-foreground hover:bg-gray-50 border shadow-md rounded-xl gap-2" data-testid="button-show-map">
            <MapPin className="h-5 w-5 text-red-600" /> Show on Map
          </Button>
        </div>

        <div className="flex items-center justify-between px-2 py-4 border-b border-border/50">
          <div className="text-center px-4">
            <p className="text-2xl font-display font-bold" data-testid="text-stats-visits">{vendor.stats?.totalScans || 0}</p>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Visits</p>
          </div>
          <div className="h-8 w-[1px] bg-border"></div>
          <div className="text-center px-4">
            <p className="text-2xl font-display font-bold" data-testid="text-stats-favorites">{vendor.stats?.totalFavorites || 0}</p>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Favorites</p>
          </div>
          <div className="h-8 w-[1px] bg-border"></div>
          <div className="text-center px-4">
            <p className="text-2xl font-display font-bold text-green-600">98%</p>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Found It</p>
          </div>
        </div>

        <Card className={cn("border-2 transition-colors", isFav ? "border-primary/20 bg-primary/5" : "border-primary border-dashed bg-white")}>
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="font-bold text-foreground">
                {isFav ? "Saved to your favorites." : "Don't lose us."}
              </p>
              <p className="text-sm text-muted-foreground leading-tight mt-1">
                {isFav ? "You'll see us in your list." : "Save so you can find us again when we move."}
              </p>
            </div>
            <Button 
              size="icon" 
              className={cn("h-12 w-12 rounded-full shadow-sm shrink-0", isFav ? "bg-primary text-white" : "bg-white text-foreground border-2 border-border")}
              onClick={handleFavorite}
              data-testid="button-favorite"
            >
              <Heart className={cn("h-6 w-6", isFav && "fill-current")} />
            </Button>
          </CardContent>
        </Card>

        <div className="prose prose-stone">
          <p className="text-lg leading-relaxed">{vendor.description}</p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger className="py-3 text-base font-medium hover:no-underline px-4 bg-muted rounded-lg">
              Details & Info
            </AccordionTrigger>
            <AccordionContent className="pt-4 px-2 space-y-4">
              {vendor.paymentTypes && vendor.paymentTypes.length > 0 && (
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Accepts: {vendor.paymentTypes.join(", ")}</span>
                </div>
              )}
              {vendor.hours && (
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">{vendor.hours}</span>
                </div>
              )}
              {vendor.instagram && (
                <div className="flex items-center gap-3">
                  <Instagram className="h-5 w-5 text-muted-foreground" />
                  <a href={`https://instagram.com/${vendor.instagram.replace('@', '')}`} target="_blank" className="font-medium text-primary hover:underline">
                    {vendor.instagram}
                  </a>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        
        {vendor.location && (
          <div className="h-48 rounded-xl overflow-hidden border border-border shadow-sm">
            <Map vendors={vendorForMap} center={[vendor.location.lat, vendor.location.lng]} zoom={15} className="h-full w-full pointer-events-none" />
          </div>
        )}

        <div className="h-12"></div>
      </div>
    </div>
  );
}
