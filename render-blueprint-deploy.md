# 🚀 SD Creation - Render Blueprint Deployment Guide

## Step 1: Go to Render Blueprint
1. Open [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → **"Blueprint"** (not Web Service)
3. This allows deployment without Git!

## Step 2: Upload Blueprint File
1. Click "Upload Blueprint"
2. Select the `render-blueprint.yaml` file from your project
3. Click "Upload"

## Step 3: Configure Environment Variables
After the service is created, go to:
1. Your service dashboard
2. Click "Environment" tab
3. Add these variables:
   - `DATABASE_URL` = your Supabase database URL
   - `SUPABASE_URL` = your Supabase project URL
   - `SUPABASE_ANON_KEY` = your Supabase anon key
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service role key
   - `CLOUDINARY_CLOUD_NAME` = your Cloudinary cloud name
   - `CLOUDINARY_API_KEY` = your Cloudinary API key
   - `CLOUDINARY_API_SECRET` = your Cloudinary API secret
   - `SESSION_SECRET` = any random string

## Step 4: Deploy
1. Click "Manual Deploy" → "Deploy latest commit"
2. Wait for deployment to complete
3. Your website will be live!

## Alternative: Quick Deploy Script
If you have the service ID, you can also use:
```bash
npm run render:direct
```

## Need Help?
- Check the deployment logs in Render dashboard
- Make sure all environment variables are set
- The service will auto-deploy when you update the blueprint 