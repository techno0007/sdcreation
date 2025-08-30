import {
  users,
  photos,
  banners,
  offerCards,
  pageVisits,
  type User,
  type UpsertUser,
  type Photo,
  type InsertPhoto,
  type Banner,
  type InsertBanner,
  type OfferCard,
  type InsertOfferCard,
  type PageVisit,
  type InsertPageVisit,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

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
  
  // Page visit operations
  createPageVisit(visit: InsertPageVisit): Promise<PageVisit>;
  getPageVisitCount(): Promise<number>;
  getVisitStatistics(): Promise<{ total: number; today: number; thisWeek: number; thisMonth: number }>;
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

  // Page visit operations
  async createPageVisit(visit: InsertPageVisit): Promise<PageVisit> {
    const [newVisit] = await db.insert(pageVisits).values(visit).returning();
    return newVisit;
  }

  async getPageVisitCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(pageVisits);
    return result[0]?.count || 0;
  }

  async getVisitStatistics(): Promise<{ total: number; today: number; thisWeek: number; thisMonth: number }> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalResult, todayResult, weekResult, monthResult] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(pageVisits),
      db.select({ count: sql<number>`count(*)` }).from(pageVisits).where(sql`timestamp >= ${today}`),
      db.select({ count: sql<number>`count(*)` }).from(pageVisits).where(sql`timestamp >= ${thisWeek}`),
      db.select({ count: sql<number>`count(*)` }).from(pageVisits).where(sql`timestamp >= ${thisMonth}`)
    ]);

    return {
      total: totalResult[0]?.count || 0,
      today: todayResult[0]?.count || 0,
      thisWeek: weekResult[0]?.count || 0,
      thisMonth: monthResult[0]?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
