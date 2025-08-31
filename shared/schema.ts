import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  serial,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Photos table
export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // pre-wedding, wedding, reception, haldi, mehendi, other
  tags: text("tags").array().default([]),
  cloudinary_url: text("cloudinary_url").notNull(),
  cloudinary_public_id: varchar("cloudinary_public_id").notNull(),
  thumbnail_url: text("thumbnail_url"),
  uploaded_by: varchar("uploaded_by").references(() => users.id),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// Banners/Posters table
export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  image_url: text("image_url").notNull(),
  link_url: text("link_url"),
  is_active: boolean("is_active").default(false),
  uploaded_by: varchar("uploaded_by").references(() => users.id),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// Offer cards table
export const offerCards = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  image_url: text("image_url").notNull(),
  link_url: text("link_url"),
  is_active: boolean("is_active").default(false),
  uploaded_by: varchar("uploaded_by").references(() => users.id),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// Page visits tracking table
export const pageVisits = pgTable("page_visits", {
  id: serial("id").primaryKey(),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  page: varchar("page").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Insert schemas
export const insertPhotoSchema = createInsertSchema(photos).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertBannerSchema = createInsertSchema(banners).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertOfferCardSchema = createInsertSchema(offerCards).omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const insertPageVisitSchema = createInsertSchema(pageVisits).omit({
  id: true,
  timestamp: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;
export type Photo = typeof photos.$inferSelect;
export type InsertBanner = z.infer<typeof insertBannerSchema>;
export type Banner = typeof banners.$inferSelect;
export type InsertOfferCard = z.infer<typeof insertOfferCardSchema>;
export type OfferCard = typeof offerCards.$inferSelect;
export type InsertPageVisit = z.infer<typeof insertPageVisitSchema>;
export type PageVisit = typeof pageVisits.$inferSelect;
