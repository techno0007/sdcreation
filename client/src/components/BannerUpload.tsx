import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Image, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

const bannerUploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  image_url: z.string().min(1, "Banner upload is required"),
  link_url: z.string().optional(),
  is_active: z.boolean().default(true),
});

type BannerUploadForm = z.infer<typeof bannerUploadSchema>;

export default function BannerUpload() {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<BannerUploadForm>({
    resolver: zodResolver(bannerUploadSchema),
    defaultValues: {
      title: "",
      description: "",
      image_url: "",
      link_url: "",
      is_active: true,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: BannerUploadForm) => {
      const response = await apiRequest("POST", "/api/admin/banners", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Banner uploaded successfully!",
      });
      form.reset();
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
        description: "Failed to upload banner. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      // Get the current Supabase session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('No active session. Please log in again.');
      }
      
      // Create FormData for server-side upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'banners'); // Organize banners in a folder
      
      // Upload to our secure server endpoint
      const response = await fetch('/api/admin/banners/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error('Upload failed');
      }
      
      const result = await response.json();
      
      // Set form values with Cloudinary data
      form.setValue("image_url", result.cloudinaryUrl);
      
      toast({
        title: "Success",
        description: "Banner uploaded to Cloudinary successfully!",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload banner. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (data: BannerUploadForm) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Image className="h-5 w-5 text-primary" />
          Upload Promotional Banner
        </h3>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* File Upload */}
          <div className="p-4 border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <Image className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-medium mb-2">Upload Banner</h4>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleFileUpload(file);
                  }
                }}
                className="hidden"
                id="banner-upload"
                data-testid="input-banner-upload"
              />
              <Label
                htmlFor="banner-upload"
                className="cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors inline-block"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                    Uploading...
                  </>
                ) : (
                  "Choose Banner"
                )}
              </Label>
              <p className="text-sm text-muted-foreground mt-2">Recommended: 1920x800px</p>
            </div>
          </div>

          {/* Form Fields */}
          <div>
            <Label htmlFor="banner-title">Banner Title</Label>
            <Input
              id="banner-title"
              {...form.register("title")}
              placeholder="Special wedding package offer"
              data-testid="input-banner-title"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="banner-description">Description</Label>
            <Textarea
              id="banner-description"
              {...form.register("description")}
              placeholder="Describe your offer or promotion"
              className="h-20"
              data-testid="textarea-banner-description"
            />
          </div>

          <Button
            type="submit"
            disabled={mutation.isPending || uploading || !form.watch("image_url")}
            className="w-full"
            data-testid="button-submit-banner"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              "Update Banner"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
