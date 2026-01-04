import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MOCK_VENDORS, useFavorites } from "@/lib/mockData";
import { MapPin, Heart, Instagram, Clock, CreditCard, Navigation, Share } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import Map from "@/components/Map";

// Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

export default function VendorProfile() {
  const [, params] = useRoute("/v/:slug");
  const slug = params?.slug;
  const vendor = MOCK_VENDORS.find(v => v.slug === slug);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0);
  }, [slug]);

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

  const isFav = isFavorite(vendor.id);

  const handleFavorite = () => {
    toggleFavorite(vendor.id);
    if (!isFav) {
        toast({
            title: "Saved to Favorites",
            description: `You'll be able to find ${vendor.name} easily now.`,
            className: "bg-primary text-white border-none"
        });
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans pb-20">
        {/* 1. Full-width hero photo carousel (Static for now) */}
        <div className="relative h-[40vh] w-full bg-gray-200">
            <img 
                src={vendor.primaryPhoto} 
                alt={vendor.name} 
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90"></div>
            
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-white">
                <div className="container max-w-md mx-auto">
                    <Badge variant={vendor.isActive ? "default" : "secondary"} className={cn("mb-2 border-none", vendor.isActive ? "bg-green-500 hover:bg-green-600" : "bg-gray-500/50 backdrop-blur text-white")}>
                        {vendor.isActive ? "Open Now" : "Offline"}
                    </Badge>
                    <h1 className="text-3xl md:text-4xl font-display font-bold leading-tight mb-1">{vendor.name}</h1>
                    <p className="text-white/80 text-lg font-medium">{vendor.shortDescription}</p>
                </div>
            </div>

            <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 left-4 text-white hover:bg-white/20 rounded-full"
                onClick={() => setLocation("/")}
            >
                <ArrowLeftIcon className="h-6 w-6" />
            </Button>
        </div>

        <div className="container max-w-md mx-auto px-4 -mt-6 relative z-10 space-y-6">
            {/* 3. Primary Actions */}
            <div className="grid grid-cols-2 gap-3">
                <Button size="lg" className="h-14 text-base font-bold bg-white text-foreground hover:bg-gray-50 border shadow-md rounded-xl gap-2">
                    <Navigation className="h-5 w-5 text-blue-600" /> Directions
                </Button>
                <Button size="lg" className="h-14 text-base font-bold bg-white text-foreground hover:bg-gray-50 border shadow-md rounded-xl gap-2">
                    <MapPin className="h-5 w-5 text-red-600" /> Show on Map
                </Button>
            </div>

            {/* 4. Proof Signals */}
            <div className="flex items-center justify-between px-2 py-4 border-b border-border/50">
                 <div className="text-center px-4">
                     <p className="text-2xl font-display font-bold">{vendor.stats.visits}</p>
                     <p className="text-xs uppercase tracking-wide text-muted-foreground">Visits</p>
                 </div>
                 <div className="h-8 w-[1px] bg-border"></div>
                 <div className="text-center px-4">
                     <p className="text-2xl font-display font-bold">{vendor.stats.favorites}</p>
                     <p className="text-xs uppercase tracking-wide text-muted-foreground">Favorites</p>
                 </div>
                 <div className="h-8 w-[1px] bg-border"></div>
                 <div className="text-center px-4">
                     <p className="text-2xl font-display font-bold text-green-600">98%</p>
                     <p className="text-xs uppercase tracking-wide text-muted-foreground">Found It</p>
                 </div>
            </div>

            {/* 5. Favorite CTA */}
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
                    >
                        <Heart className={cn("h-6 w-6", isFav && "fill-current")} />
                    </Button>
                </CardContent>
            </Card>

            {/* Description */}
            <div className="prose prose-stone">
                <p className="text-lg leading-relaxed">{vendor.description}</p>
            </div>

            {/* 7. Collapsible Details */}
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1" className="border-b-0">
                    <AccordionTrigger className="py-3 text-base font-medium hover:no-underline px-4 bg-muted rounded-lg">
                         Details & Info
                    </AccordionTrigger>
                    <AccordionContent className="pt-4 px-2 space-y-4">
                         <div className="flex items-center gap-3">
                             <CreditCard className="h-5 w-5 text-muted-foreground" />
                             <span className="font-medium">Accepts: {vendor.paymentTypes.join(", ")}</span>
                         </div>
                         <div className="flex items-center gap-3">
                             <Clock className="h-5 w-5 text-muted-foreground" />
                             <span className="font-medium">{vendor.hours}</span>
                         </div>
                         <div className="flex items-center gap-3">
                             <Instagram className="h-5 w-5 text-muted-foreground" />
                             <a href={`https://instagram.com/${vendor.instagram.replace('@', '')}`} target="_blank" className="font-medium text-primary hover:underline">
                                 {vendor.instagram}
                             </a>
                         </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
            
            {/* Map Preview at bottom */}
            <div className="h-48 rounded-xl overflow-hidden border border-border shadow-sm">
                 <Map vendors={[vendor]} center={[vendor.location.lat, vendor.location.lng]} zoom={15} className="h-full w-full pointer-events-none" />
            </div>

            <div className="h-12"></div> {/* Spacer */}
        </div>
    </div>
  );
}

function ArrowLeftIcon({ className, onClick }: { className?: string, onClick?: () => void }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} onClick={onClick} style={{cursor: 'pointer'}}>
            <path d="m12 19-7-7 7-7"/>
            <path d="M19 12H5"/>
        </svg>
    )
}
