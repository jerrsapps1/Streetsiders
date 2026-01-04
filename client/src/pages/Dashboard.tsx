import { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_VENDORS } from "@/lib/mockData";
import { MapPin, QrCode, Share2, Download, ExternalLink, Heart, Users, Clock, Upload, X } from "lucide-react";
import QRCode from "react-qr-code";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

// Simulating logged in as the first vendor
const CURRENT_VENDOR = MOCK_VENDORS[0];

export default function Dashboard() {
  const [isActive, setIsActive] = useState(CURRENT_VENDOR.isActive);
  const [vendorDetails, setVendorDetails] = useState(CURRENT_VENDOR);
  const { toast } = useToast();
  const { t } = useTranslation();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>(vendorDetails.additionalPhotos || []);

  const handleGoLive = () => {
    setIsActive(!isActive);
    toast({
        title: !isActive ? "You are now LIVE!" : "You are now OFFLINE",
        description: !isActive ? "Customers can see your location on the map." : "Your location is hidden.",
        variant: !isActive ? "default" : "destructive",
        className: !isActive ? "bg-green-600 text-white border-none" : "",
    });
  };

  const handleSaveProfile = () => {
    toast({
        title: "Profile Saved",
        description: "Your changes have been updated.",
    });
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        // In a real app, we'd upload to server. Here we just fake it with a local object URL or placeholder
        // For mockup, let's just use a placeholder from the file name or a fake URL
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

  return (
    <Layout>
      <div className="space-y-6 pb-20">
        
        {/* 1. STATUS / GO LIVE */}
        <section className="space-y-4">
             <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl">Dashboard</h2>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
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
                                <p className="text-muted-foreground text-sm">{vendorDetails.location.label}</p>
                                <p className="text-xs text-muted-foreground mt-1">Updated: {vendorDetails.location.lastUpdated}</p>
                             </div>
                        </div>
                        
                        <Button 
                            size="lg" 
                            className={`w-full text-lg h-14 font-bold rounded-xl transition-all ${isActive ? 'bg-white border-2 border-red-500 text-red-500 hover:bg-red-50' : 'bg-primary text-white hover:bg-primary/90 shadow-md'}`}
                            onClick={handleGoLive}
                        >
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
                    <span className="text-3xl font-display font-bold">{vendorDetails.stats.visits}</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide mt-1">Visits Today</span>
                </CardContent>
            </Card>
            <Card className="bg-white border shadow-sm">
                <CardContent className="p-4 flex flex-col items-center text-center">
                    <span className="text-3xl font-display font-bold">{vendorDetails.stats.favorites}</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide mt-1">New Favorites</span>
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
                            <QRCode value={`https://streetsiders.app/v/${vendorDetails.slug}`} size={200} />
                        </div>
                        <div className="grid grid-cols-1 w-full gap-3">
                            <Button variant="outline" className="w-full h-12 gap-2 border-black">
                                <Download className="h-4 w-4"/> Download PDF Sign
                            </Button>
                            <Button variant="ghost" className="w-full gap-2 text-muted-foreground">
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
                            <Input value={vendorDetails.name} onChange={(e) => setVendorDetails({...vendorDetails, name: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label>What you sell (Short)</Label>
                            <Input value={vendorDetails.shortDescription} onChange={(e) => setVendorDetails({...vendorDetails, shortDescription: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label>About</Label>
                            <Textarea className="h-24" value={vendorDetails.description} onChange={(e) => setVendorDetails({...vendorDetails, description: e.target.value})} />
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
                            <Input value={vendorDetails.hours} onChange={(e) => setVendorDetails({...vendorDetails, hours: e.target.value})} />
                        </div>
                         <Button onClick={handleSaveProfile} className="w-full bg-primary hover:bg-primary/90 text-white">Save Changes</Button>
                         
                         <div className="pt-4 border-t mt-4">
                            <Button variant="outline" className="w-full" asChild>
                                <a href={`/v/${vendorDetails.slug}`} target="_blank" rel="noreferrer">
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
                            <p className="text-2xl font-mono font-bold tracking-widest text-primary">TACO-2024</p>
                        </div>
                        <Button className="w-full">Copy Code</Button>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
