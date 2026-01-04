import { Link, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { MapPin, User, Heart, Globe, Moon, Sun, Laptop } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { CookieBanner } from "@/components/CookieBanner";

export default function Layout({ children, className }: { children: React.ReactNode; className?: string }) {
  const [location] = useLocation();
  const { t, i18n } = useTranslation();
  const { setTheme } = useTheme();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('streetsiders_lang', lng);
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground flex flex-col">
      {/* Mobile-first Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 max-w-6xl mx-auto">
          <Link href="/">
            <a className="font-display text-2xl font-bold tracking-tighter hover:opacity-80 transition-opacity">
              StreetSiders
            </a>
          </Link>
          
          <nav className="flex items-center gap-2">
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  {t('theme.light')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  {t('theme.dark')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  {t('theme.system')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <Globe className="h-5 w-5" />
                        <span className="sr-only">Language</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => changeLanguage('en')}>English</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage('es')}>Español</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <div className="h-6 w-[1px] bg-border mx-1"></div>

            <Link href="/favorites">
              <a className={cn("p-2 rounded-full hover:bg-muted transition-colors relative", location === "/favorites" && "text-primary")}>
                <Heart className="h-5 w-5" />
                <span className="sr-only">Favorites</span>
              </a>
            </Link>
            <Link href="/dashboard">
              <a className={cn("p-2 rounded-full hover:bg-muted transition-colors", location === "/dashboard" && "text-primary")}>
                <User className="h-5 w-5" />
                <span className="sr-only">Vendor Login</span>
              </a>
            </Link>
          </nav>
        </div>
      </header>

      <main className={cn("flex-1 container max-w-md mx-auto px-4 py-6", className)}>
        {children}
      </main>

      <Footer />
      <CookieBanner />
      <Toaster />
    </div>
  );
}
