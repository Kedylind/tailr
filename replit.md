# Overview

TAILR is a social navigator application for urban exploration, specifically focused on NYC and other cities. It combines interactive mapping, social features, and AI-powered recommendations to help users discover curated restaurants, bars, cafes, and gyms. The application features a Tinder-style discovery interface, social feed with check-ins, user profiles, custom lists, and real-time notifications.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing, providing a lightweight alternative to React Router.

**State Management**: 
- TanStack Query (React Query) for server state management and caching
- React Context for global user state
- Local component state for UI interactions

**UI Components**: Radix UI primitives with custom styling via shadcn/ui component library, providing accessible and composable components.

**Styling**: 
- Tailwind CSS with custom theme configuration
- Custom CSS variables for theming (cream/white color scheme with burnt orange accents)
- Framer Motion for animations and transitions

**Map Integration**: Leaflet library with React-Leaflet for interactive maps showing place locations.

**Type Safety**: Full TypeScript coverage with shared types between frontend and backend via the `/shared` directory.

## Backend Architecture

**Framework**: Express.js server with TypeScript, compiled to CommonJS for production.

**API Design**: RESTful API endpoints organized by resource (places, posts, users, etc.) with clear CRUD operations.

**Data Validation**: Zod schemas for runtime type validation and request validation, with shared schema definitions between client and server.

**Database Layer**: 
- Drizzle ORM for type-safe database queries
- PostgreSQL via Neon serverless driver
- Schema-first approach with migrations managed by Drizzle Kit

**Session Management**: The storage layer supports user authentication and session handling (architecture suggests session-based auth).

**Error Handling**: Centralized error handling with Zod validation errors converted to user-friendly messages.

## Data Storage

**Database**: PostgreSQL (configured for Neon serverless)

**ORM**: Drizzle ORM providing:
- Type-safe queries with full TypeScript inference
- Schema definitions co-located in `/shared/schema.ts`
- Migration management via drizzle-kit

**Schema Design**:
- Users table with profiles, avatars, bios, and favorite vibes
- Places table with geolocation data, ratings, tags, and descriptions
- Posts table linking users and places for social check-ins
- Social features: likes, comments, followers, saved places
- Lists for organizing favorite places
- Notifications for user interactions
- Stories for ephemeral social content

**Data Access Layer**: Storage interface pattern (`IStorage`) providing abstraction over database operations, making it easier to test and potentially swap implementations.

## File Storage

**Provider**: Replit App Storage (Google Cloud Storage under the hood)

**Integration**: `server/replit_integrations/object_storage/` provides:
- Presigned URL generation for direct client-to-storage uploads
- File serving via `GET /objects/:path`
- ACL policy utilities for access control

**Upload flow**: Two-step presigned URL pattern — client requests a URL from the server, then uploads the file directly to GCS. The server stores the resulting object path (`/objects/uploads/<uuid>`) as the photo URL in the database.

**Client utilities**:
- `client/src/hooks/use-upload.ts` — React hook for the presigned URL upload flow
- `client/src/components/ObjectUploader.tsx` — Uppy v5-based upload button with modal UI

**Used by**: Place photo gallery (Add Photo modal in `client/src/pages/Home.tsx`)

## External Dependencies

**UI Libraries**:
- Radix UI for accessible component primitives
- Framer Motion for animations
- Leaflet for mapping
- React Day Picker for date selection
- CMDK for command palette functionality

**Data & Forms**:
- TanStack Query for data fetching and caching
- React Hook Form for form management
- Zod for schema validation
- date-fns for date formatting

**Database**:
- Neon serverless PostgreSQL
- Drizzle ORM and Drizzle Kit

**Development**:
- Vite for development server and building
- ESBuild for server bundling
- Replit-specific plugins for development experience (cartographer, dev banner, runtime error overlay)

**Build Strategy**: 
- Client built with Vite to static assets
- Server bundled with ESBuild with selective dependency bundling (allowlist approach) to optimize cold start times
- Shared code between client and server via `/shared` directory