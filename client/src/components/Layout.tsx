import { Link, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { MapPin, User, Heart } from "lucide-react";

export default function Layout({ children, className }: { children: React.ReactNode; className?: string }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background font-sans text-foreground flex flex-col">
      {/* Mobile-first Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 max-w-md mx-auto">
          <Link href="/" className="font-display text-2xl font-bold tracking-tighter hover:opacity-80 transition-opacity">
            StreetSiders
          </Link>
          
          <nav className="flex items-center gap-4">
             {/* Only show these if we are not in a specific flow that hides them, keeping it simple for now */}
            <Link href="/favorites" className={cn("p-2 rounded-full hover:bg-muted transition-colors relative flex items-center justify-center", location === "/favorites" && "text-primary")}>
                <Heart className="h-5 w-5" />
                <span className="sr-only">Favorites</span>
            </Link>
            <Link href="/dashboard" className={cn("p-2 rounded-full hover:bg-muted transition-colors flex items-center justify-center", location === "/dashboard" && "text-primary")}>
                <User className="h-5 w-5" />
                <span className="sr-only">Vendor Login</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className={cn("flex-1 container max-w-md mx-auto px-4 py-6", className)}>
        {children}
      </main>

      <Toaster />
    </div>
  );
}
