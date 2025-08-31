import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, uploadFileRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Loader2 } from "lucide-react";

const photoUploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  tags: z.string().optional(),
  cloudinary_url: z.string().min(1, "Photo upload is required"),
  cloudinary_public_id: z.string().optional(),
  thumbnail_url: z.string().optional(),
});

type PhotoUploadForm = z.infer<typeof photoUploadSchema>;

export default function PhotoUpload() {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PhotoUploadForm>({
    resolver: zodResolver(photoUploadSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      tags: "",
      cloudinary_url: "",
      cloudinary_public_id: "",
      thumbnail_url: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: PhotoUploadForm) => {
      const response = await apiRequest("POST", "/api/admin/photos", {
        ...data,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : [],
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Photo uploaded successfully!",
      });
      form.reset();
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
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      // Create FormData for server-side upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'photos'); // Organize photos in a folder
      
      // Upload to our secure server endpoint using uploadFileRequest
      const response = await uploadFileRequest("POST", "/api/admin/photos/upload", formData);
      const result = await response.json();
      
      // Set form values with Cloudinary data
      form.setValue("cloudinary_url", result.cloudinaryUrl);
      form.setValue("cloudinary_public_id", result.publicId);
      form.setValue("thumbnail_url", result.thumbnailUrl);
      
      toast({
        title: "Success",
        description: "Photo uploaded to Cloudinary successfully!",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (data: PhotoUploadForm) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          Upload New Photo
        </h3>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* File Upload */}
          <div className="p-4 border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-medium mb-2">Upload Photo</h4>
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
                id="photo-upload"
                data-testid="input-photo-upload"
              />
              <Label
                htmlFor="photo-upload"
                className="cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors inline-block"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                    Uploading...
                  </>
                ) : (
                  "Choose File"
                )}
              </Label>
              <p className="text-sm text-muted-foreground mt-2">Supports JPG, PNG, WebP</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                {...form.register("title")}
                placeholder="Photo title"
                data-testid="input-title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select onValueChange={(value) => form.setValue("category", value)}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pre-wedding">Pre-Wedding</SelectItem>
                  <SelectItem value="wedding">Wedding</SelectItem>
                  <SelectItem value="reception">Reception</SelectItem>
                  <SelectItem value="haldi">Haldi</SelectItem>
                  <SelectItem value="mehendi">Mehendi</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.category.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              placeholder="Photo description (optional)"
              className="h-20"
              data-testid="textarea-description"
            />
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              {...form.register("tags")}
              placeholder="wedding, bengali, traditional (comma separated)"
              data-testid="input-tags"
            />
          </div>

          <Button
            type="submit"
            disabled={mutation.isPending || uploading || !form.watch("cloudinary_url")}
            className="w-full"
            data-testid="button-submit-photo"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              "Upload Photo"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
