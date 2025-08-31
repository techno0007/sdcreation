# SD CREATION - Wedding Photography Website

A professional wedding photography website built with React, Express.js, and Supabase.

## 🚀 Features

- **Hero Section**: Dynamic banner rotation with multiple images
- **Gallery**: Category-based photo gallery with pagination and lightbox
- **Offers Section**: Special offers with poster-style cards
- **About Us**: Company information and statistics
- **Services**: Wedding photography services showcase
- **Social Media**: Facebook and Instagram integration
- **Admin Panel**: Content management system
- **Responsive Design**: Mobile-first approach

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: Supabase (PostgreSQL)
- **Image Storage**: Cloudinary
- **Authentication**: Supabase Auth
- **Deployment**: Render

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd sdcreation
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=your_supabase_database_url
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   SESSION_SECRET=your_session_secret
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

## 🚀 Deployment on Render

1. **Push your code to GitHub**
2. **Go to [render.com](https://render.com)**
3. **Create a new Web Service**
4. **Connect your GitHub repository**
5. **Configure environment variables**
6. **Deploy!**

### Environment Variables for Render:
- `NODE_ENV=production`
- `PORT=10000`
- `DATABASE_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `SESSION_SECRET`

## 📁 Project Structure

```
sdcreation/
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utility functions
│   │   └── main.tsx       # App entry point
│   └── index.html         # HTML template
├── server/                # Backend Express app
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   └── index.ts           # Server entry point
├── shared/                # Shared schemas
│   └── schema.ts          # Database schemas
└── package.json           # Project dependencies
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - TypeScript type checking

## 📞 Contact

- **Phone**: 8509969881 / 8013607920
- **Email**: contact@sdcreation.com
- **Facebook**: [SD Creation Facebook](https://www.facebook.com/share/1EYqXRZJrR/)
- **Instagram**: [SD Creation Instagram](https://www.instagram.com/sdcreation201704)

## 👨‍💻 Developer

Developed by **DDKTECH** (WhatsApp: 8820746227)

---

© 2025 SD Creation. All rights reserved. 