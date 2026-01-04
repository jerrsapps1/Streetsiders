import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Share2, Download, ExternalLink, Upload, X, Loader2 } from "lucide-react";
import QRCode from "react-qr-code";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// API functions
async function fetchVendorById(id: number) {
  const res = await fetch(`/api/vendors/${id}/by-id`);
  if (!res.ok) throw new Error('Failed to fetch vendor');
  return res.json();
}

async function updateVendor(id: number, data: any) {
  const res = await fetch(`/api/vendors/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update vendor');
  return res.json();
}

async function setVendorLocation(vendorId: number, lat: number, lng: number, label: string) {
  const res = await fetch(`/api/vendors/${vendorId}/location`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat, lng, label })
  });
  if (!res.ok) throw new Error('Failed to set location');
  return res.json();
}

async function goOffline(vendorId: number) {
  const res = await fetch(`/api/vendors/${vendorId}/offline`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to go offline');
  return res.json();
}

// For MVP, we simulate a "logged in" vendor by ID
const DEMO_VENDOR_ID = 1;

export default function Dashboard() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  
  // Fetch vendor data from API
  const { data: vendor, isLoading, error } = useQuery({
    queryKey: ['vendor-dashboard', DEMO_VENDOR_ID],
    queryFn: () => fetchVendorById(DEMO_VENDOR_ID)
  });
  
  // Local form state
  const [formData, setFormData] = useState({
    name: '',
    shortDescription: '',
    description: '',
    hours: '',
    instagram: ''
  });
  
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  
  // Sync form data when vendor loads
  useEffect(() => {
    if (vendor) {
      setFormData({
        name: vendor.name || '',
        shortDescription: vendor.shortDescription || '',
        description: vendor.description || '',
        hours: vendor.hours || '',
        instagram: vendor.instagram || ''
      });
      setUploadedPhotos(vendor.additionalPhotoUrls || []);
    }
  }, [vendor]);
  
  // Mutations
  const updateMutation = useMutation({
    mutationFn: (data: any) => updateVendor(DEMO_VENDOR_ID, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-dashboard'] });
      toast({ title: "Profile Saved", description: "Your changes have been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save changes.", variant: "destructive" });
    }
  });
  
  const goLiveMutation = useMutation({
    mutationFn: () => {
      // For demo, use Austin coordinates
      return setVendorLocation(DEMO_VENDOR_ID, 30.2672, -97.7431, "Downtown Austin");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-dashboard'] });
      toast({
        title: "You are now LIVE!",
        description: "Customers can see your location on the map.",
        className: "bg-green-600 text-white border-none"
      });
    }
  });
  
  const goOfflineMutation = useMutation({
    mutationFn: () => goOffline(DEMO_VENDOR_ID),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-dashboard'] });
      toast({
        title: "You are now OFFLINE",
        description: "Your location is hidden.",
        variant: "destructive"
      });
    }
  });

  const handleGoLive = () => {
    if (vendor?.isActive) {
      goOfflineMutation.mutate();
    } else {
      goLiveMutation.mutate();
    }
  };

  const handleSaveProfile = () => {
    updateMutation.mutate(formData);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newPhoto = URL.createObjectURL(e.target.files[0]);
      if (uploadedPhotos.length < 10) {
        setUploadedPhotos([...uploadedPhotos, newPhoto]);
        toast({ title: "Photo uploaded" });
      } else {
        toast({ title: "Max 10 photos allowed", variant: "destructive" });
      }
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...uploadedPhotos];
    newPhotos.splice(index, 1);
    setUploadedPhotos(newPhotos);
  };
  
  const handleCopyCode = () => {
    if (vendor?.referralCode) {
      navigator.clipboard.writeText(vendor.referralCode);
      toast({ title: "Copied!", description: "Referral code copied to clipboard." });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !vendor) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="font-display text-2xl mb-4">Unable to load dashboard</h2>
          <p className="text-muted-foreground">Please try again later.</p>
        </div>
      </Layout>
    );
  }

  const isActive = vendor.isActive;

  return (
    <Layout>
      <div className="space-y-6 pb-20">
        
        {/* 1. STATUS / GO LIVE */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Dashboard</h2>
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`} data-testid="status-badge">
              {isActive ? t('status.open') : t('status.offline')}
            </div>
          </div>

          <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] overflow-hidden">
            <div className={`h-2 w-full ${isActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-muted rounded-full">
                    <MapPin className="h-6 w-6 text-foreground" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Current Location</h3>
                    <p className="text-muted-foreground text-sm" data-testid="text-location">
                      {vendor.location?.label || "No location set"}
                    </p>
                    {vendor.location && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Updated: {new Date(vendor.location.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                
                <Button 
                  size="lg" 
                  className={`w-full text-lg h-14 font-bold rounded-xl transition-all ${isActive ? 'bg-white border-2 border-red-500 text-red-500 hover:bg-red-50' : 'bg-primary text-white hover:bg-primary/90 shadow-md'}`}
                  onClick={handleGoLive}
                  disabled={goLiveMutation.isPending || goOfflineMutation.isPending}
                  data-testid="button-go-live"
                >
                  {(goLiveMutation.isPending || goOfflineMutation.isPending) && (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  )}
                  {isActive ? "Stop Sharing Location" : "Go Live Here"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 2. TODAY'S MOMENTUM */}
        <section className="grid grid-cols-2 gap-3">
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <span className="text-3xl font-display font-bold" data-testid="text-stats-scans">{vendor.stats?.totalScans || 0}</span>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide mt-1">Total Scans</span>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <span className="text-3xl font-display font-bold" data-testid="text-stats-favorites">{vendor.stats?.totalFavorites || 0}</span>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide mt-1">Total Favorites</span>
            </CardContent>
          </Card>
        </section>

        <Tabs defaultValue="qr" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 h-12 rounded-xl">
            <TabsTrigger value="qr" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Your QR</TabsTrigger>
            <TabsTrigger value="profile" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Profile</TabsTrigger>
            <TabsTrigger value="invite" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Invite</TabsTrigger>
          </TabsList>
          
          {/* 3. YOUR QR */}
          <TabsContent value="qr" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Your StreetSider QR</CardTitle>
                <CardDescription>Customers scan this to find your page.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6">
                <div className="bg-white p-6 rounded-xl border-2 border-black shadow-lg">
                  <QRCode value={`${window.location.origin}/v/${vendor.slug}`} size={200} />
                </div>
                <div className="grid grid-cols-1 w-full gap-3">
                  <Button variant="outline" className="w-full h-12 gap-2 border-black" data-testid="button-download-pdf">
                    <Download className="h-4 w-4"/> Download PDF Sign
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 text-muted-foreground" data-testid="button-share-link">
                    <Share2 className="h-4 w-4"/> Share Link
                  </Button>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-sm text-yellow-800">
                  <strong>Tip:</strong> Place this where customers pay or pick up their order.
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 5. EDIT PROFILE */}
          <TabsContent value="profile" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Edit Profile</CardTitle>
                <CardDescription>This is what customers see.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Vendor Name</Label>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    data-testid="input-vendor-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>What you sell (Short)</Label>
                  <Input 
                    value={formData.shortDescription} 
                    onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                    data-testid="input-short-desc"
                  />
                </div>
                <div className="space-y-2">
                  <Label>About</Label>
                  <Textarea 
                    className="h-24" 
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    data-testid="input-description"
                  />
                </div>

                {/* PHOTO UPLOAD SECTION */}
                <div className="space-y-2">
                  <Label>{t('dashboard.photos')}</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedPhotos.map((photo, i) => (
                      <div key={i} className="relative aspect-square rounded-md overflow-hidden group">
                        <img src={photo} className="w-full h-full object-cover" />
                        <button 
                          onClick={() => removePhoto(i)}
                          className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {uploadedPhotos.length < 10 && (
                      <label className="border-2 border-dashed border-muted-foreground/25 rounded-md aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                        <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                        <span className="text-[10px] text-muted-foreground text-center px-1">Add Photo</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                      </label>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.uploadDesc')}</p>
                </div>

                <div className="space-y-2">
                  <Label>Typical Hours</Label>
                  <Input 
                    value={formData.hours} 
                    onChange={(e) => setFormData({...formData, hours: e.target.value})}
                    data-testid="input-hours"
                  />
                </div>
                <Button 
                  onClick={handleSaveProfile} 
                  className="w-full bg-primary hover:bg-primary/90 text-white"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
                 
                <div className="pt-4 border-t mt-4">
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`/v/${vendor.slug}`} target="_blank" rel="noreferrer">
                      Preview Public Page <ExternalLink className="ml-2 h-4 w-4"/>
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 6. INVITE */}
          <TabsContent value="invite" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-display">Invite other vendors</CardTitle>
                <CardDescription>Build the network. Earn karma.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-muted rounded-lg border text-center mb-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Your Referral Code</p>
                  <p className="text-2xl font-mono font-bold tracking-widest text-primary" data-testid="text-referral-code">
                    {vendor.referralCode || "N/A"}
                  </p>
                </div>
                <Button className="w-full" onClick={handleCopyCode} data-testid="button-copy-code">
                  Copy Code
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
