import { supabase } from "./supabaseAuth";
import type { User, UpsertUser, Photo, InsertPhoto, Banner, InsertBanner, OfferCard, InsertOfferCard, PageVisit, InsertPageVisit } from "@shared/schema";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Photo operations
  getPhotos(): Promise<Photo[]>;
  getPhotosByCategory(category: string): Promise<Photo[]>;
  getPhotoById(id: number): Promise<Photo | undefined>;
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  deletePhoto(id: number): Promise<void>;
  
  // Banner operations
  getBanners(): Promise<Banner[]>;
  getActiveBanner(): Promise<Banner | undefined>;
  getAllActiveBanners(): Promise<Banner[]>;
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
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return data;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .upsert(userData, { onConflict: 'id' })
      .select()
      .single();
    
    if (error) throw new Error(`Failed to upsert user: ${error.message}`);
    return data;
  }

  // Photo operations
  async getPhotos(): Promise<Photo[]> {
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching photos:', error);
      return [];
    }
    return data || [];
  }

  async getPhotosByCategory(category: string): Promise<Photo[]> {
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching photos by category:', error);
      return [];
    }
    return data || [];
  }

  async getPhotoById(id: number): Promise<Photo | undefined> {
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return data;
  }

  async createPhoto(photo: InsertPhoto): Promise<Photo> {
    try {
      console.log('Storage: Creating photo with data:', photo);
      
      // Ensure uploaded_by is set for RLS policies
      const photoData = {
        ...photo,
        uploaded_by: (photo as any).uploaded_by || (photo as any).uploadedBy,
      };
      
      console.log('Storage: Final photo data for insert:', photoData);
      
      const { data, error } = await supabase
        .from('photos')
        .insert(photoData)
        .select()
        .single();
      
      if (error) {
        console.error('Storage: Supabase insert error:', error);
        throw new Error(`Failed to create photo: ${error.message}`);
      }
      
      console.log('Storage: Photo created successfully:', data);
      return data;
    } catch (error) {
      console.error('Storage: Unexpected error in createPhoto:', error);
      throw error;
    }
  }

  async deletePhoto(id: number): Promise<void> {
    const { error } = await supabase
      .from('photos')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(`Failed to delete photo: ${error.message}`);
  }

  // Banner operations
  async getBanners(): Promise<Banner[]> {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching banners:', error);
      return [];
    }
    return data || [];
  }

  async getActiveBanner(): Promise<Banner | undefined> {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', 'true') // Use string 'true' since column is text type
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error) return undefined;
    return data;
  }

  async getAllActiveBanners(): Promise<Banner[]> {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', 'true') // Use string 'true' since column is text type
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching all active banners:', error);
      return [];
    }
    return data || [];
  }

  async createBanner(banner: InsertBanner): Promise<Banner> {
    try {
      console.log('Storage: Creating banner with data:', banner);
      
      // Only deactivate other banners if the new banner should be the only active one
      // For now, let's allow multiple active banners for rotation
      // const { error: deactivateError } = await supabase
      //   .from('banners')
      //   .update({ is_active: 'false' })
      //   .eq('is_active', 'true');
      
      // if (deactivateError) {
      //   console.error('Storage: Error deactivating banners:', deactivateError);
      // }
      
      // Ensure uploaded_by is set for RLS policies and convert is_active to string
      const bannerData = {
        ...banner,
        uploaded_by: (banner as any).uploaded_by || (banner as any).uploadedBy,
        // Convert is_active to string since database column is text type
        is_active: (banner as any).is_active ? 'true' : 'false'
      };
      
      console.log('Storage: Final banner data for insert:', bannerData);
      
      const { data, error } = await supabase
        .from('banners')
        .insert(bannerData)
        .select()
        .single();
      
      if (error) {
        console.error('Storage: Supabase insert error:', error);
        throw new Error(`Failed to create banner: ${error.message}`);
      }
      
      console.log('Storage: Banner created successfully:', data);
      return data;
    } catch (error) {
      console.error('Storage: Unexpected error in createBanner:', error);
      throw error;
    }
  }

  async deleteBanner(id: number): Promise<void> {
    const { error } = await supabase
      .from('banners')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(`Failed to delete banner: ${error.message}`);
  }

  // Offer card operations
  async getOfferCards(): Promise<OfferCard[]> {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching offer cards:', error);
      return [];
    }
    return data || [];
  }

  async getActiveOfferCards(): Promise<OfferCard[]> {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('is_active', 'true')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching active offer cards:', error);
      return [];
    }
    return data || [];
  }

  async createOfferCard(offerCard: InsertOfferCard): Promise<OfferCard> {
    const { data, error } = await supabase
      .from('offers')
      .insert(offerCard)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create offer card: ${error.message}`);
    return data;
  }

  async updateOfferCard(id: number, offerCard: Partial<InsertOfferCard>): Promise<OfferCard> {
    const { data, error } = await supabase
      .from('offers')
      .update({ ...offerCard, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update offer card: ${error.message}`);
    return data;
  }

  async deleteOfferCard(id: number): Promise<void> {
    const { error } = await supabase
      .from('offers')
      .delete()
      .eq('id', id);
    
    if (error) throw new Error(`Failed to delete offer card: ${error.message}`);
  }

  // Page visit operations
  async createPageVisit(visit: InsertPageVisit): Promise<PageVisit> {
    const { data, error } = await supabase
      .from('page_visits')
      .insert(visit)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating page visit:', error);
      // Return a mock visit if database is not available
      return {
        id: 0,
        ipAddress: visit.ipAddress || null,
        userAgent: visit.userAgent || null,
        page: visit.page,
        timestamp: new Date()
      } as PageVisit;
    }
    return data;
  }

  async getPageVisitCount(): Promise<number> {
    const { count, error } = await supabase
      .from('page_visits')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.error('Error getting page visit count:', error);
      return 0;
    }
    return count || 0;
  }

  async getVisitStatistics(): Promise<{ total: number; today: number; thisWeek: number; thisMonth: number }> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    try {
      const [totalResult, todayResult, weekResult, monthResult] = await Promise.all([
        supabase.from('page_visits').select('*', { count: 'exact', head: true }),
        supabase.from('page_visits').select('*', { count: 'exact', head: true }).gte('timestamp', today.toISOString()),
        supabase.from('page_visits').select('*', { count: 'exact', head: true }).gte('timestamp', thisWeek.toISOString()),
        supabase.from('page_visits').select('*', { count: 'exact', head: true }).gte('timestamp', thisMonth.toISOString())
      ]);

      return {
        total: totalResult.count || 0,
        today: todayResult.count || 0,
        thisWeek: weekResult.count || 0,
        thisMonth: monthResult.count || 0,
      };
    } catch (error) {
      console.error('Error getting visit statistics:', error);
      return { total: 0, today: 0, thisWeek: 0, thisMonth: 0 };
    }
  }
}

export const storage = new DatabaseStorage();
