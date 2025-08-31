# 🚀 SD Creation - GitHub Setup Guide

## Option A: Quick GitHub Setup

### Step 1: Create GitHub Repository
1. Go to [GitHub.com](https://github.com)
2. Click "New repository"
3. Name: `sdcreation`
4. Make it **Public** (free)
5. Don't initialize with README
6. Click "Create repository"

### Step 2: Connect Your Local Project
Run these commands in your terminal:

```bash
# Add GitHub as remote
git remote add origin https://github.com/YOUR_USERNAME/sdcreation.git

# Push your code
git push -u origin main
```

### Step 3: Deploy to Render
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: `sdcreation-website`
   - Environment: `Node`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start`
   - Plan: `Free`

## Option B: Use Existing Service
If you already have a service, just update the repository:
1. Go to your service dashboard
2. Click "Settings" → "Repository"
3. Update the repository URL
4. Deploy!

## Need Help?
- Make sure you're logged into GitHub
- The repository should be public for free Render deployment
- Check that all files are committed before pushing 