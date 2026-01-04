import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import "@/lib/i18n"; // Initialize i18n
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import VendorProfile from "@/pages/VendorProfile";
import Favorites from "@/pages/Favorites";
import Layout from "@/components/Layout";
import Map from "@/components/Map";
import { MOCK_VENDORS } from "@/lib/mockData";
import Terms from "@/pages/Terms";
import Privacy from "@/pages/Privacy";
import Cookies from "@/pages/Cookies";

// Simple Map View Page
function MapView() {
    // Simulating the API request that returns only active vendors
    const activeVendors = MOCK_VENDORS.filter(v => v.isActive);

    return (
        <Layout className="px-0 py-0 max-w-none h-[calc(100vh-56px)]">
             <Map vendors={activeVendors} className="h-full w-full" zoom={14} enableNearMe />
        </Layout>
    )
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/v/:slug" component={VendorProfile} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/map-view" component={MapView} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/cookies" component={Cookies} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <TooltipProvider>
            <Router />
          </TooltipProvider>
        </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
