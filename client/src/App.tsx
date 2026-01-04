import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import VendorProfile from "@/pages/VendorProfile";
import Favorites from "@/pages/Favorites";
import Layout from "@/components/Layout";
import Map from "@/components/Map";
import { MOCK_VENDORS } from "@/lib/mockData";

// Simple Map View Page
function MapView() {
    return (
        <Layout className="px-0 py-0 max-w-none h-[calc(100vh-56px)]">
             <Map vendors={MOCK_VENDORS} className="h-full w-full" zoom={14} />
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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
