# Overview

This is a Bengali wedding photography website for "SD CREATION" featuring a sophisticated full-stack architecture. The application serves as a portfolio and booking platform where visitors can view categorized photo galleries, contact the photographer via WhatsApp, and see promotional banners. It includes a secure admin panel for content management with photo uploads, banner management, and offer card creation. The frontend emphasizes an elegant, festive red-gold wedding theme with smooth animations and mobile-first responsive design.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with React 18 and TypeScript, using Vite for development and build processes. The UI framework leverages shadcn/ui components with Radix UI primitives for accessible, customizable components. Styling is handled through Tailwind CSS with a custom wedding theme featuring festive red-gold colors. The application uses Wouter for client-side routing and Framer Motion for smooth animations. State management is handled by TanStack Query for server state and React hooks for local state.

## Component Structure
The frontend follows a modular component architecture with reusable UI components, page components, and feature-specific components. Key sections include a hero banner area, categorized photo gallery with lightbox functionality, offers/packages section, and contact integration with WhatsApp. The gallery supports category filtering (Pre-Wedding, Wedding, Reception, Haldi, Mehendi, Other) and includes lazy loading for performance optimization.

## Backend Architecture
The server uses Express.js with TypeScript, implementing a RESTful API structure. The application serves both API endpoints and static files, with middleware for request logging, error handling, and session management. Routes are organized into public endpoints for gallery viewing and protected admin endpoints for content management.

## Authentication System
Authentication is implemented using Replit's OpenID Connect integration with Passport.js. The system includes session management with PostgreSQL storage, automatic token refresh, and role-based access control. Admin routes are protected with authentication middleware that redirects unauthorized users to the login flow.

## Database Design
The application uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema includes tables for user management (required for Replit Auth), photo metadata storage, banner/promotional content, offer cards, and session storage. Photos are organized by categories with support for tags, titles, descriptions, and metadata tracking.

## Content Management
Images are hosted on Cloudinary for optimized delivery and automatic image transformations. The admin panel provides interfaces for uploading photos with category assignment, managing promotional banners, and creating offer cards. All uploads include automatic thumbnail generation and URL management through Cloudinary's API.

## Responsive Design
The frontend implements a mobile-first approach with responsive breakpoints and touch-friendly interactions. The gallery uses a responsive grid layout that adapts to different screen sizes, and the lightbox component supports both touch gestures and keyboard navigation for accessibility.

# External Dependencies

## Cloud Services
- **Cloudinary**: Image hosting, optimization, and delivery with automatic transformations and CDN distribution
- **Neon Database**: PostgreSQL database hosting with connection pooling through the Neon serverless driver

## Authentication
- **Replit Auth**: OpenID Connect authentication system integrated with Passport.js for secure user management and session handling

## UI and Styling
- **shadcn/ui**: Component library built on Radix UI primitives providing accessible, customizable React components
- **Tailwind CSS**: Utility-first CSS framework for responsive design and consistent styling
- **Framer Motion**: Animation library for smooth transitions and interactive effects

## Development and Build
- **Vite**: Fast development server and optimized build tool with TypeScript support
- **Drizzle Kit**: Database schema management and migration tool for PostgreSQL operations

## Communication
- **WhatsApp Business API**: Direct integration for customer inquiries with pre-filled message templates and multiple contact numbers (8509969881 / 8013607920)