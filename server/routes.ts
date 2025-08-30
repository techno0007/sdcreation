import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPhotoSchema, insertBannerSchema, insertOfferCardSchema, insertPageVisitSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Visitor tracking middleware
  app.use((req, res, next) => {
    // Track page visits for public pages
    if (req.method === 'GET' && !req.path.startsWith('/api/admin')) {
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';
      const page = req.path;
      
      // Don't await to avoid slowing down responses
      storage.createPageVisit({ ipAddress, userAgent, page }).catch(console.error);
    }
    next();
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const { category } = req.query;
      let photos;
      
      if (category && category !== 'all') {
        photos = await storage.getPhotosByCategory(category as string);
      } else {
        photos = await storage.getPhotos();
      }
      
      res.json(photos);
    } catch (error) {
      console.error("Error fetching photos:", error);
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
  app.post('/api/admin/photos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photoData = insertPhotoSchema.parse({
        ...req.body,
        uploadedBy: userId,
      });
      
      const photo = await storage.createPhoto(photoData);
      res.json(photo);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid photo data", errors: error.errors });
        return;
      }
      console.error("Error creating photo:", error);
      res.status(500).json({ message: "Failed to create photo" });
    }
  });

  app.delete('/api/admin/photos/:id', isAuthenticated, async (req, res) => {
    try {
      const photoId = parseInt(req.params.id);
      await storage.deletePhoto(photoId);
      res.json({ message: "Photo deleted successfully" });
    } catch (error) {
      console.error("Error deleting photo:", error);
      res.status(500).json({ message: "Failed to delete photo" });
    }
  });

  app.get('/api/admin/photos', isAuthenticated, async (req, res) => {
    try {
      const photos = await storage.getPhotos();
      res.json(photos);
    } catch (error) {
      console.error("Error fetching admin photos:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  app.post('/api/admin/banners', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bannerData = insertBannerSchema.parse({
        ...req.body,
        uploadedBy: userId,
      });
      
      const banner = await storage.createBanner(bannerData);
      res.json(banner);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid banner data", errors: error.errors });
        return;
      }
      console.error("Error creating banner:", error);
      res.status(500).json({ message: "Failed to create banner" });
    }
  });

  app.get('/api/admin/banners', isAuthenticated, async (req, res) => {
    try {
      const banners = await storage.getBanners();
      res.json(banners);
    } catch (error) {
      console.error("Error fetching admin banners:", error);
      res.status(500).json({ message: "Failed to fetch banners" });
    }
  });

  app.delete('/api/admin/banners/:id', isAuthenticated, async (req, res) => {
    try {
      const bannerId = parseInt(req.params.id);
      await storage.deleteBanner(bannerId);
      res.json({ message: "Banner deleted successfully" });
    } catch (error) {
      console.error("Error deleting banner:", error);
      res.status(500).json({ message: "Failed to delete banner" });
    }
  });

  app.post('/api/admin/offers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const offerData = insertOfferCardSchema.parse({
        ...req.body,
        uploadedBy: userId,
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

  app.put('/api/admin/offers/:id', isAuthenticated, async (req, res) => {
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

  app.delete('/api/admin/offers/:id', isAuthenticated, async (req, res) => {
    try {
      const offerId = parseInt(req.params.id);
      await storage.deleteOfferCard(offerId);
      res.json({ message: "Offer deleted successfully" });
    } catch (error) {
      console.error("Error deleting offer:", error);
      res.status(500).json({ message: "Failed to delete offer" });
    }
  });

  app.get('/api/admin/offers', isAuthenticated, async (req, res) => {
    try {
      const offers = await storage.getOfferCards();
      res.json(offers);
    } catch (error) {
      console.error("Error fetching admin offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Statistics endpoint for admin
  app.get('/api/admin/statistics', isAuthenticated, async (req, res) => {
    try {
      const visitStats = await storage.getVisitStatistics();
      const totalPhotos = await storage.getPhotos();
      const totalOffers = await storage.getOfferCards();
      const totalBanners = await storage.getBanners();
      
      res.json({
        visitors: visitStats,
        photos: totalPhotos.length,
        offers: totalOffers.filter(o => o.isActive === 'true').length,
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
