import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PhotoUpload from "@/components/PhotoUpload";
import BannerUpload from "@/components/BannerUpload";
import OfferCardUpload from "@/components/OfferCardUpload";
import { Camera, Image, BarChart3, LogOut, Settings, Trash2 } from "lucide-react";
import type { Photo, Banner, OfferCard } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: photos } = useQuery<Photo[]>({
    queryKey: ["/api/admin/photos"],
    enabled: isAuthenticated,
  });

  const { data: banners } = useQuery<Banner[]>({
    queryKey: ["/api/admin/banners"],
    enabled: isAuthenticated,
  });

  const { data: offers } = useQuery<OfferCard[]>({
    queryKey: ["/api/admin/offers"],
    enabled: isAuthenticated,
  });

  const { data: statistics } = useQuery<{
    visitors: { total: number; today: number; thisWeek: number; thisMonth: number };
    photos: number;
    offers: number;
    banners: number;
  }>({
    queryKey: ["/api/admin/statistics"],
    enabled: isAuthenticated,
  });

  // Delete mutations
  const deletePhotoMutation = useMutation({
    mutationFn: async (photoId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/photos/${photoId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Photo deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/photos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/photos"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete photo. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteBannerMutation = useMutation({
    mutationFn: async (bannerId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/banners/${bannerId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Banner deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/banners"] });
      queryClient.invalidateQueries({ queryKey: ["/api/banners/active"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete banner. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteOfferMutation = useMutation({
    mutationFn: async (offerId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/offers/${offerId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Offer card deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/offers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete offer card. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete handlers
  const deletePhoto = (photoId: number) => {
    if (confirm("Are you sure you want to delete this photo?")) {
      deletePhotoMutation.mutate(photoId);
    }
  };

  const deleteBanner = (bannerId: number) => {
    if (confirm("Are you sure you want to delete this banner?")) {
      deleteBannerMutation.mutate(bannerId);
    }
  };

  const deleteOffer = (offerId: number) => {
    if (confirm("Are you sure you want to delete this offer card?")) {
      deleteOfferMutation.mutate(offerId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted py-12 px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold font-playfair text-primary mb-4">Admin Access</h2>
              <p className="text-muted-foreground mb-6">Sign in to manage your photography portfolio</p>
              <Button
                onClick={() => window.location.href = "/api/login"}
                className="w-full"
                data-testid="button-login"
              >
                Sign In with Replit
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-card shadow-sm border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold font-playfair text-primary">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your photography portfolio</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-muted-foreground">
                {(user as any)?.firstName || (user as any)?.email || "Admin User"}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="photos" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="photos" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="banners" className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              Banners
            </TabsTrigger>
            <TabsTrigger value="offers" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Offers
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Statistics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="photos" className="space-y-6">
            <PhotoUpload />
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Manage Photos</h3>
                {photos && photos.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {photos.map((photo) => (
                      <div key={photo.id} className="border rounded-lg p-4 relative group">
                        <img
                          src={photo.thumbnailUrl || photo.cloudinaryUrl}
                          alt={photo.title}
                          className="w-full h-32 object-cover rounded mb-2"
                        />
                        <h4 className="font-medium truncate">{photo.title}</h4>
                        <p className="text-sm text-muted-foreground">{photo.category}</p>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deletePhoto(photo.id)}
                          data-testid={`button-delete-photo-${photo.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No photos uploaded yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="banners" className="space-y-6">
            <BannerUpload />
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Manage Banners</h3>
                {banners && banners.length > 0 ? (
                  <div className="space-y-4">
                    {banners.map((banner) => (
                      <div key={banner.id} className="border rounded-lg p-4 flex gap-4 relative group">
                        <img
                          src={banner.cloudinaryUrl}
                          alt={banner.title}
                          className="w-24 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium">{banner.title}</h4>
                          <p className="text-sm text-muted-foreground">{banner.description}</p>
                          <p className="text-xs text-muted-foreground">
                            Active: {banner.isActive === 'true' ? 'Yes' : 'No'}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deleteBanner(banner.id)}
                          data-testid={`button-delete-banner-${banner.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No banners uploaded yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="offers" className="space-y-6">
            <OfferCardUpload />
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Manage Offer Cards</h3>
                {offers && offers.length > 0 ? (
                  <div className="space-y-4">
                    {offers.map((offer) => (
                      <div key={offer.id} className="border rounded-lg p-4 relative group">
                        <div className="flex gap-4">
                          {offer.cloudinaryUrl && (
                            <img
                              src={offer.cloudinaryUrl}
                              alt={offer.title}
                              className="w-24 h-16 object-cover rounded"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-medium">{offer.title}</h4>
                            <p className="text-sm text-muted-foreground">{offer.description}</p>
                            {offer.price && (
                              <p className="text-primary font-semibold">{offer.price}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              Status: {offer.isActive === 'true' ? 'Active' : 'Inactive'}
                            </p>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => deleteOffer(offer.id)}
                            data-testid={`button-delete-offer-${offer.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No offers created yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {statistics?.visitors.total || 0}
                  </div>
                  <div className="text-muted-foreground">Total Visitors</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-accent">
                    {statistics?.visitors.today || 0}
                  </div>
                  <div className="text-muted-foreground">Today's Visitors</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-secondary">
                    {statistics?.visitors.thisWeek || 0}
                  </div>
                  <div className="text-muted-foreground">This Week</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {statistics?.visitors.thisMonth || 0}
                  </div>
                  <div className="text-muted-foreground">This Month</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {statistics?.photos || 0}
                  </div>
                  <div className="text-muted-foreground">Total Photos</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-secondary">6</div>
                  <div className="text-muted-foreground">Categories</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-accent">
                    {statistics?.offers || 0}
                  </div>
                  <div className="text-muted-foreground">Active Offers</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {statistics?.banners || 0}
                  </div>
                  <div className="text-muted-foreground">Banners</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
