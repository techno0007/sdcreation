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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Gift, Loader2, Upload } from "lucide-react";

const offerCardUploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  image_url: z.string().optional(),
  link_url: z.string().optional(),
  is_active: z.boolean().default(true),
});

type OfferCardUploadForm = z.infer<typeof offerCardUploadSchema>;

export default function OfferCardUpload() {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<OfferCardUploadForm>({
    resolver: zodResolver(offerCardUploadSchema),
    defaultValues: {
      title: "",
      description: "",
      image_url: "",
      link_url: "",
      is_active: true,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: OfferCardUploadForm) => {
      const response = await apiRequest("POST", "/api/admin/offers", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Offer card created successfully!",
      });
      form.reset();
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
        description: "Failed to create offer card. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);

      // Upload to Cloudinary via our server using uploadFileRequest
      const response = await uploadFileRequest("POST", "/api/admin/offers/upload", formData);
      const result = await response.json();
      
      form.setValue("image_url", result.cloudinaryUrl);
      
      toast({
        title: "Success",
        description: "Offer image uploaded to Cloudinary!",
      });
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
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
        description: "Failed to upload offer image to Cloudinary.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (data: OfferCardUploadForm) => {
    mutation.mutate(data);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          Create New Offer Card
        </h3>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* File Upload (Optional) */}
          <div className="p-4 border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-medium mb-2">Upload Offer Image (Optional)</h4>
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
                id="offer-upload"
                data-testid="input-offer-upload"
              />
              <Label
                htmlFor="offer-upload"
                className="cursor-pointer bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/90 transition-colors inline-block"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                    Uploading...
                  </>
                ) : (
                  "Choose Image"
                )}
              </Label>
              <p className="text-sm text-muted-foreground mt-2">Add an image for your offer (optional)</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="offer-title">Offer Title</Label>
              <Input
                id="offer-title"
                {...form.register("title")}
                placeholder="Complete Wedding Package"
                data-testid="input-offer-title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="offer-link">Link URL</Label>
              <Input
                id="offer-link"
                {...form.register("link_url")}
                placeholder="https://example.com/offer"
                data-testid="input-offer-link"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="offer-description">Description</Label>
            <Textarea
              id="offer-description"
              {...form.register("description")}
              placeholder="Describe your offer package..."
              className="h-24"
              data-testid="textarea-offer-description"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="offer-active"
              checked={form.watch("is_active")}
              onCheckedChange={(checked) => form.setValue("is_active", checked)}
              data-testid="switch-offer-active"
            />
            <Label htmlFor="offer-active">Make offer active</Label>
          </div>

          <Button
            type="submit"
            disabled={mutation.isPending || uploading}
            className="w-full"
            data-testid="button-submit-offer"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              "Create Offer Card"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}