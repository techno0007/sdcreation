import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { validateAdmin, validateAuth } from "./auth";
import { insertPhotoSchema, insertBannerSchema, insertOfferCardSchema, insertPageVisitSchema } from "@shared/schema";
import { z } from "zod";
import crypto from 'crypto';
import multer from 'multer';

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Generate Cloudinary signature for secure API calls
function generateCloudinarySignature(publicId: string): string {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const params = `public_id=${publicId}&timestamp=${timestamp}`;
  const signature = crypto.createHash('sha1').update(params + process.env.CLOUDINARY_API_SECRET).digest('hex');
  return signature;
}

// Generate optimized Cloudinary URLs for different use cases
function generateOptimizedUrl(originalUrl: string, transformation: string = ''): string {
  if (!originalUrl.includes('cloudinary.com')) return originalUrl;
  
  const baseUrl = originalUrl.replace('/upload/', '/upload/');
  if (transformation) {
    return baseUrl.replace('/upload/', `/upload/${transformation}/`);
  }
  return baseUrl;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Visitor tracking middleware (disabled until page_visits table is created)
  app.use((req, res, next) => {
    // Track page visits for public pages
    if (req.method === 'GET' && !req.path.startsWith('/api/admin')) {
      // Temporarily disabled - page_visits table doesn't exist yet
      // const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      // const userAgent = req.headers['user-agent'] || 'unknown';
      // const page = req.path;
      
      // Don't await to avoid slowing down responses
      // storage.createPageVisit({ ipAddress, userAgent, page }).catch(console.error);
    }
    next();
  });

  // Auth routes
  app.get('/api/auth/user', validateAuth, async (req: any, res) => {
    try {
      const userId = req.user.id; // Use Supabase user.id instead of claims.sub
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Public photo routes
  app.get('/api/photos', async (req, res) => {
    try {
      const { category, optimize } = req.query;
      let photos;
      
      if (category && category !== 'all') {
        photos = await storage.getPhotosByCategory(category as string);
      } else {
        photos = await storage.getPhotos();
      }
      
      // Apply optimization if requested
      if (optimize === 'true') {
        photos = photos.map(photo => ({
          ...photo,
          cloudinary_url: generateOptimizedUrl(photo.cloudinary_url, 'f_auto,q_auto,w_800'),
          thumbnail_url: generateOptimizedUrl(photo.cloudinary_url, 'f_auto,q_auto,w_300,h_200,c_fill')
        }));
      }
      
      res.json(photos);
    } catch (error) {
      console.error("Error fetching photos:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  // Category-specific photo routes with optimization
  app.get('/api/photos/:category', async (req, res) => {
    try {
      const { category } = req.params;
      const { optimize } = req.query;
      
      let photos = await storage.getPhotosByCategory(category);
      
      // Apply optimization if requested
      if (optimize === 'true') {
        photos = photos.map(photo => ({
          ...photo,
          cloudinary_url: generateOptimizedUrl(photo.cloudinary_url, 'f_auto,q_auto,w_800'),
          thumbnail_url: generateOptimizedUrl(photo.cloudinary_url, 'f_auto,q_auto,w_300,h_200,c_fill')
        }));
      }
      
      res.json(photos);
    } catch (error) {
      console.error("Error fetching photos by category:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  // Public banner routes
  app.get('/api/banners/active', async (req, res) => {
    try {
      const banner = await storage.getActiveBanner();
      res.json(banner);
    } catch (error) {
      console.error("Error fetching active banner:", error);
      res.status(500).json({ message: "Failed to fetch banner" });
    }
  });

  app.get('/api/banners/active-all', async (req, res) => {
    try {
      const banners = await storage.getAllActiveBanners();
      res.json(banners);
    } catch (error) {
      console.error("Error fetching all active banners:", error);
      res.status(500).json({ message: "Failed to fetch banners" });
    }
  });

  // Public offer cards routes
  app.get('/api/offers', async (req, res) => {
    try {
      const offers = await storage.getActiveOfferCards();
      res.json(offers);
    } catch (error) {
      console.error("Error fetching offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Protected admin routes
  app.post('/api/admin/photos/upload', validateAdmin, upload.single('file'), async (req: any, res) => {
    try {
      // Handle file upload to Cloudinary
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file provided" });
      }

      // Upload to Cloudinary using server-side credentials
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_UPLOAD_PRESET) {
        throw new Error('Cloudinary configuration missing');
      }
      
      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`;
      
      // Create FormData for Cloudinary
      const formData = new FormData();
      formData.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
      formData.append('upload_preset', process.env.CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', process.env.CLOUDINARY_CLOUD_NAME);
      formData.append('folder', 'photos');

      const uploadResponse = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to Cloudinary');
      }

      const result = await uploadResponse.json();
      
      // Generate thumbnail URL
      const thumbnailUrl = result.secure_url.replace('/upload/', '/upload/c_fill,w_300,h_200/');
      
      res.json({
        cloudinaryUrl: result.secure_url,
        publicId: result.public_id,
        thumbnailUrl: thumbnailUrl,
        message: "File uploaded successfully"
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  app.post('/api/admin/offers/upload', validateAdmin, upload.single('file'), async (req: any, res) => {
    try {
      // Handle file upload to Cloudinary
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file provided" });
      }

      // Upload to Cloudinary using server-side credentials
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_UPLOAD_PRESET) {
        throw new Error('Cloudinary configuration missing');
      }
      
      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`;
      
      // Create FormData for Cloudinary
      const formData = new FormData();
      formData.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
      formData.append('upload_preset', process.env.CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', process.env.CLOUDINARY_CLOUD_NAME);
      formData.append('folder', 'offers');

      const uploadResponse = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to Cloudinary');
      }

      const result = await uploadResponse.json();
      
      res.json({
        cloudinaryUrl: result.secure_url,
        publicId: result.public_id,
        message: "Offer image uploaded successfully"
      });
    } catch (error) {
      console.error("Error uploading offer image:", error);
      res.status(500).json({ message: "Failed to upload offer image" });
    }
  });

  app.post('/api/admin/banners/upload', validateAdmin, upload.single('file'), async (req: any, res) => {
    try {
      // Handle file upload to Cloudinary
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: "No file provided" });
      }

      // Upload to Cloudinary using server-side credentials
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_UPLOAD_PRESET) {
        throw new Error('Cloudinary configuration missing');
      }
      
      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`;
      
      // Create FormData for Cloudinary
      const formData = new FormData();
      formData.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
      formData.append('upload_preset', process.env.CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', process.env.CLOUDINARY_CLOUD_NAME);
      formData.append('folder', 'banners');

      const uploadResponse = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to Cloudinary');
      }

      const result = await uploadResponse.json();
      
      res.json({
        cloudinaryUrl: result.secure_url,
        publicId: result.public_id,
        message: "Banner uploaded successfully"
      });
    } catch (error) {
      console.error("Error uploading banner:", error);
      res.status(500).json({ message: "Failed to upload banner" });
    }
  });

  app.post('/api/admin/photos', validateAdmin, async (req: any, res) => {
    try {
      const userId = req.user.id; // Use Supabase user.id instead of claims.sub
      
      // Log the request data for debugging
      console.log('Photo creation request:', { body: req.body, userId });
      
      const photoData = insertPhotoSchema.parse({
        ...req.body,
        uploaded_by: userId,
      });
      
      console.log('Parsed photo data:', photoData);
      
      const photo = await storage.createPhoto(photoData);
      res.json(photo);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Photo validation error:', error.errors);
        res.status(400).json({ message: "Invalid photo data", errors: error.errors });
        return;
      }
      console.error("Error creating photo:", error);
      res.status(500).json({ message: "Failed to create photo" });
    }
  });

  app.delete('/api/admin/photos/:id', validateAdmin, async (req, res) => {
    try {
      const photoId = parseInt(req.params.id);
      await storage.deletePhoto(photoId);
      res.json({ message: "Photo deleted successfully" });
    } catch (error) {
      console.error("Error deleting photo:", error);
      res.status(500).json({ message: "Failed to delete photo" });
    }
  });

  app.delete('/api/admin/photos/:id/cloudinary', validateAdmin, async (req, res) => {
    try {
      const photoId = parseInt(req.params.id);
      const photo = await storage.getPhotoById(photoId);
      
      if (!photo) {
        return res.status(404).json({ message: "Photo not found" });
      }

      if (photo.cloudinary_public_id) {
        // Delete from Cloudinary
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
          throw new Error('Cloudinary configuration missing');
        }
        
        const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/destroy`;
        const formData = new FormData();
        formData.append('public_id', photo.cloudinary_public_id);
        formData.append('api_key', process.env.CLOUDINARY_API_KEY);
        formData.append('signature', generateCloudinarySignature(photo.cloudinary_public_id));

        const deleteResponse = await fetch(cloudinaryUrl, {
          method: 'POST',
          body: formData,
        });

        if (deleteResponse.ok) {
          res.json({ message: "Photo deleted from Cloudinary successfully" });
        } else {
          res.status(500).json({ message: "Failed to delete from Cloudinary" });
        }
      } else {
        res.json({ message: "No Cloudinary public ID found" });
      }
    } catch (error) {
      console.error("Error deleting photo from Cloudinary:", error);
      res.status(500).json({ message: "Failed to delete photo from Cloudinary" });
    }
  });

  app.get('/api/admin/photos', validateAdmin, async (req, res) => {
    try {
      const photos = await storage.getPhotos();
      res.json(photos);
    } catch (error) {
      console.error("Error fetching admin photos:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  app.post('/api/admin/banners', validateAdmin, async (req: any, res) => {
    try {
      const userId = req.user.id; // Use Supabase user.id instead of claims.sub
      
      // Log the request data for debugging
      console.log('Banner creation request:', { body: req.body, userId });
      
      const bannerData = insertBannerSchema.parse({
        ...req.body,
        uploaded_by: userId,
      });
      
      console.log('Parsed banner data:', bannerData);
      
      const banner = await storage.createBanner(bannerData);
      res.json(banner);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Banner validation error:', error.errors);
        res.status(400).json({ message: "Invalid banner data", errors: error.errors });
        return;
      }
      console.error("Error creating banner:", error);
      res.status(500).json({ message: "Failed to create banner" });
    }
  });

  app.get('/api/admin/banners', validateAdmin, async (req, res) => {
    try {
      const banners = await storage.getBanners();
      res.json(banners);
    } catch (error) {
      console.error("Error fetching admin banners:", error);
      res.status(500).json({ message: "Failed to fetch banners" });
    }
  });

  app.delete('/api/admin/banners/:id', validateAdmin, async (req, res) => {
    try {
      const bannerId = parseInt(req.params.id);
      await storage.deleteBanner(bannerId);
      res.json({ message: "Banner deleted successfully" });
    } catch (error) {
      console.error("Error deleting banner:", error);
      res.status(500).json({ message: "Failed to delete banner" });
    }
  });

  app.post('/api/admin/offers', validateAdmin, async (req: any, res) => {
    try {
      const userId = req.user.id; // Use Supabase user.id instead of claims.sub
      const offerData = insertOfferCardSchema.parse({
        ...req.body,
        uploaded_by: userId,
      });
      
      const offer = await storage.createOfferCard(offerData);
      res.json(offer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid offer data", errors: error.errors });
        return;
      }
      console.error("Error creating offer:", error);
      res.status(500).json({ message: "Failed to create offer" });
    }
  });

  app.put('/api/admin/offers/:id', validateAdmin, async (req, res) => {
    try {
      const offerId = parseInt(req.params.id);
      const offerData = req.body;
      
      const offer = await storage.updateOfferCard(offerId, offerData);
      res.json(offer);
    } catch (error) {
      console.error("Error updating offer:", error);
      res.status(500).json({ message: "Failed to update offer" });
    }
  });

  app.delete('/api/admin/offers/:id', validateAdmin, async (req, res) => {
    try {
      const offerId = parseInt(req.params.id);
      await storage.deleteOfferCard(offerId);
      res.json({ message: "Offer deleted successfully" });
    } catch (error) {
      console.error("Error deleting offer:", error);
      res.status(500).json({ message: "Failed to delete offer" });
    }
  });

  app.get('/api/admin/offers', validateAdmin, async (req, res) => {
    try {
      const offers = await storage.getOfferCards();
      res.json(offers);
    } catch (error) {
      console.error("Error fetching admin offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Statistics endpoint for admin
  app.get('/api/admin/statistics', validateAdmin, async (req, res) => {
    try {
      const visitStats = await storage.getVisitStatistics();
      const totalPhotos = await storage.getPhotos();
      const totalOffers = await storage.getOfferCards();
      const totalBanners = await storage.getBanners();
      
      res.json({
        visitors: visitStats,
        photos: totalPhotos.length,
        offers: totalOffers.filter(o => o.is_active === true).length,
        banners: totalBanners.length,
      });
    } catch (error) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
