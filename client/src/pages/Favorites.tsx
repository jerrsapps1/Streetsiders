import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MOCK_VENDORS, useFavorites } from "@/lib/mockData";
import { Link } from "wouter";
import { MapPin, ArrowRight, Heart, HeartOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Favorites() {
  const { favorites, toggleFavorite } = useFavorites();

  const favoriteVendors = MOCK_VENDORS.filter(v => favorites.includes(v.id));

  return (
    <Layout>
      <div className="space-y-6">
        <div>
            <h2 className="font-display text-3xl mb-2">Your Spots</h2>
            <p className="text-muted-foreground">The places you want to find again.</p>
        </div>

        {favoriteVendors.length === 0 ? (
             <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed border-border">
                <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground text-lg mb-4">No favorites yet.</p>
                <Link href="/map-view">
                    <Button>Find vendors</Button>
                </Link>
             </div>
        ) : (
            <div className="grid gap-4">
                {favoriteVendors.map(vendor => (
                    <Link key={vendor.id} href={`/v/${vendor.slug}`} className="block">
                        <Card className="hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-border">
                            <div className="flex h-32">
                                <div className="w-32 bg-gray-200 shrink-0">
                                    <img src={vendor.primaryPhoto} alt={vendor.name} className="h-full w-full object-cover" />
                                </div>
                                <div className="flex-1 p-3 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start">
                                             <h3 className="font-display font-bold text-lg leading-tight">{vendor.name}</h3>
                                             {vendor.isActive && (
                                                <span className="h-2 w-2 rounded-full bg-green-500 shrink-0 mt-1"></span>
                                             )}
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{vendor.shortDescription}</p>
                                    </div>
                                    
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center text-xs text-muted-foreground">
                                            <MapPin className="h-3 w-3 mr-1" />
                                            {vendor.isActive ? vendor.location.label : "Offline"}
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2" onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            toggleFavorite(vendor.id);
                                        }}>
                                            <Heart className="h-4 w-4 fill-primary text-primary" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        )}

        {/* Gentle Upgrade Banner */}
        <div className="bg-primary/5 border border-primary/10 p-4 rounded-lg mt-8 text-center">
            <p className="text-sm font-medium text-primary mb-2">Want to save these forever?</p>
            <p className="text-xs text-muted-foreground mb-3">Sign in to sync your favorites across devices.</p>
            <Button variant="outline" size="sm" className="bg-white hover:bg-white text-primary border-primary/20">Sign In (Demo)</Button>
        </div>
      </div>
    </Layout>
  );
}
