import {
  users,
  photos,
  banners,
  offerCards,
  type User,
  type UpsertUser,
  type Photo,
  type InsertPhoto,
  type Banner,
  type InsertBanner,
  type OfferCard,
  type InsertOfferCard,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Photo operations
  getPhotos(): Promise<Photo[]>;
  getPhotosByCategory(category: string): Promise<Photo[]>;
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  deletePhoto(id: number): Promise<void>;
  
  // Banner operations
  getBanners(): Promise<Banner[]>;
  getActiveBanner(): Promise<Banner | undefined>;
  createBanner(banner: InsertBanner): Promise<Banner>;
  deleteBanner(id: number): Promise<void>;
  
  // Offer card operations
  getOfferCards(): Promise<OfferCard[]>;
  getActiveOfferCards(): Promise<OfferCard[]>;
  createOfferCard(offerCard: InsertOfferCard): Promise<OfferCard>;
  updateOfferCard(id: number, offerCard: Partial<InsertOfferCard>): Promise<OfferCard>;
  deleteOfferCard(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Photo operations
  async getPhotos(): Promise<Photo[]> {
    return await db.select().from(photos).orderBy(desc(photos.createdAt));
  }

  async getPhotosByCategory(category: string): Promise<Photo[]> {
    return await db.select().from(photos)
      .where(eq(photos.category, category))
      .orderBy(desc(photos.createdAt));
  }

  async createPhoto(photo: InsertPhoto): Promise<Photo> {
    const [newPhoto] = await db.insert(photos).values(photo).returning();
    return newPhoto;
  }

  async deletePhoto(id: number): Promise<void> {
    await db.delete(photos).where(eq(photos.id, id));
  }

  // Banner operations
  async getBanners(): Promise<Banner[]> {
    return await db.select().from(banners).orderBy(desc(banners.createdAt));
  }

  async getActiveBanner(): Promise<Banner | undefined> {
    const [banner] = await db.select().from(banners)
      .where(eq(banners.isActive, 'true'))
      .orderBy(desc(banners.createdAt))
      .limit(1);
    return banner;
  }

  async createBanner(banner: InsertBanner): Promise<Banner> {
    // Deactivate all existing banners
    await db.update(banners).set({ isActive: 'false' });
    
    const [newBanner] = await db.insert(banners).values(banner).returning();
    return newBanner;
  }

  async deleteBanner(id: number): Promise<void> {
    await db.delete(banners).where(eq(banners.id, id));
  }

  // Offer card operations
  async getOfferCards(): Promise<OfferCard[]> {
    return await db.select().from(offerCards).orderBy(desc(offerCards.createdAt));
  }

  async getActiveOfferCards(): Promise<OfferCard[]> {
    return await db.select().from(offerCards)
      .where(eq(offerCards.isActive, 'true'))
      .orderBy(desc(offerCards.createdAt));
  }

  async createOfferCard(offerCard: InsertOfferCard): Promise<OfferCard> {
    const [newOfferCard] = await db.insert(offerCards).values(offerCard).returning();
    return newOfferCard;
  }

  async updateOfferCard(id: number, offerCard: Partial<InsertOfferCard>): Promise<OfferCard> {
    const [updatedOfferCard] = await db.update(offerCards)
      .set({ ...offerCard, updatedAt: new Date() })
      .where(eq(offerCards.id, id))
      .returning();
    return updatedOfferCard;
  }

  async deleteOfferCard(id: number): Promise<void> {
    await db.delete(offerCards).where(eq(offerCards.id, id));
  }
}

export const storage = new DatabaseStorage();
