import { Link } from "wouter";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, QrCode } from "lucide-react";
import Map from "@/components/Map";
import { MOCK_VENDORS } from "@/lib/mockData";
import { motion } from "framer-motion";
import foodTruckImg from "@assets/stock_images/food_truck_serving_c_dca1f57b.jpg";

export default function Home() {
  return (
    <Layout className="px-0 py-0 max-w-none">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-background pt-16 md:pt-20 lg:pt-32 pb-16">
            <div className="container px-4 max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col gap-6"
                >
                    <h1 className="text-5xl md:text-7xl font-display font-bold leading-[0.9] text-foreground">
                        Street-side businesses. <br/>
                        <span className="text-primary">Where they are now.</span>
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-md leading-relaxed">
                        StreetSiders helps you find the vendors that move — food trucks, pop-ups, and street-side businesses — wherever they are today.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 mt-4">
                        <Button asChild size="lg" className="h-14 px-8 text-lg rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black bg-primary text-white hover:bg-primary/90">
                            <Link href="/map-view">
                                Open the map <MapPin className="ml-2 h-5 w-5"/>
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg rounded-none border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:bg-muted">
                            <Link href="/dashboard">
                                I'm a vendor
                            </Link>
                        </Button>
                    </div>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="relative hidden md:block"
                >
                    <div className="relative aspect-square md:aspect-[4/5] rounded-xl overflow-hidden border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] bg-white p-4">
                         {/* Mockup of the app inside the hero */}
                         <div className="absolute inset-0 bg-muted/20 z-0"></div>
                         <div className="relative z-10 h-full flex flex-col gap-4">
                            <div className="h-1/2 w-full rounded-lg overflow-hidden border border-border shadow-sm">
                                <Map vendors={MOCK_VENDORS} className="h-full w-full" zoom={13} />
                            </div>
                            <div className="flex-1 bg-white rounded-lg border border-border p-4 shadow-sm flex flex-col gap-3">
                                <div className="h-40 rounded-md overflow-hidden bg-gray-100">
                                    <img src={foodTruckImg} alt="Vendor" className="w-full h-full object-cover" />
                                </div>
                                <div className="space-y-1">
                                    <div className="h-6 w-3/4 bg-gray-100 rounded animate-pulse"></div>
                                    <div className="h-4 w-1/2 bg-gray-100 rounded animate-pulse"></div>
                                </div>
                            </div>
                         </div>
                    </div>
                </motion.div>
            </div>
        </section>

        {/* Mobile Map Preview (only visible on mobile) */}
        <section className="md:hidden px-4 pb-16">
            <div className="h-[400px] w-full rounded-xl overflow-hidden border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                <Map vendors={MOCK_VENDORS} className="h-full w-full" zoom={12} />
            </div>
             <div className="mt-4 text-center">
                <p className="text-sm text-muted-foreground">Map shows live vendors in your area</p>
            </div>
        </section>

        {/* Features / Problem-Solution */}
        <section className="bg-white border-t border-border py-20">
            <div className="container px-4 max-w-4xl mx-auto">
                <div className="grid md:grid-cols-2 gap-16">
                    <div>
                        <h3 className="font-display text-3xl mb-4">The Problem</h3>
                        <p className="text-lg text-muted-foreground">
                            Street-side businesses move. Google Maps needs addresses. Instagram stories expire. Customers love you, but they can't always find you.
                        </p>
                    </div>
                    <div>
                        <h3 className="font-display text-3xl mb-4 text-primary">The Solution</h3>
                        <p className="text-lg text-muted-foreground">
                            Post one QR code. When you move, you just "Go Live" at your new spot. Customers scan it to find you now and later.
                        </p>
                        <div className="mt-6 flex items-center gap-4 text-sm font-medium">
                            <span className="flex items-center gap-2"><QrCode className="h-4 w-4"/> Scan to find</span>
                            <span className="h-1 w-1 rounded-full bg-border"></span>
                            <span className="flex items-center gap-2"><MapPin className="h-4 w-4"/> Always live</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

         {/* Final CTA */}
         <section className="py-24 bg-muted/30">
            <div className="container px-4 text-center">
                 <h2 className="font-display text-4xl md:text-5xl mb-8">Ready to be found?</h2>
                 <Button asChild size="lg" className="h-16 px-10 text-xl rounded-full bg-foreground text-background hover:bg-foreground/90 transition-all hover:scale-105">
                    <Link href="/dashboard">
                        Get your QR Code
                    </Link>
                </Button>
            </div>
         </section>
    </Layout>
  );
}
