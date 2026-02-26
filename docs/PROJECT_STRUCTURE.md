# Project Structure

Complete overview of the MediaMind project organization.

## Directory Structure

```
ai-media-library-v1/
│
├── app/                          # Next.js App Router
│   ├── api/                      # Backend API Routes (Serverless Functions)
│   │   ├── debug/               # Environment debugging (dev only)
│   │   ├── files/               # File CRUD operations
│   │   │   └── [id]/           # Dynamic route for single file
│   │   ├── health/              # Health check endpoint
│   │   ├── library-summary/     # AI library overview generation
│   │   ├── retry-analysis/      # Retry failed AI analysis
│   │   ├── search/              # Semantic search endpoint
│   │   ├── status/              # System status check
│   │   └── upload/              # File upload + AI processing
│   │
│   ├── dashboard/               # Main Application Dashboard
│   │   └── page.tsx            # Dashboard page component
│   │
│   ├── login/                   # Authentication Pages
│   │   └── page.tsx            # Login/signup page
│   │
│   ├── favicon.ico              # App icon
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
│
├── components/                   # React Components
│   ├── ui/                      # Base UI Components (Radix UI)
│   │   ├── avatar.tsx          # User avatar
│   │   ├── badge.tsx           # Badge component
│   │   ├── button.tsx          # Button component
│   │   ├── card.tsx            # Card container
│   │   ├── dialog.tsx          # Modal dialog
│   │   ├── dropdown-menu.tsx   # Dropdown menu
│   │   ├── input.tsx           # Input field
│   │   ├── scroll-area.tsx     # Scrollable area
│   │   ├── skeleton.tsx        # Loading skeleton
│   │   └── textarea.tsx        # Text area input
│   │
│   ├── demo-banner.tsx          # Demo mode banner
│   ├── empty-state.tsx          # Empty state placeholder
│   ├── file-card.tsx            # File display card
│   ├── file-details-modal.tsx   # File viewer/editor modal
│   ├── filter-panel.tsx         # Tag/topic filtering UI
│   ├── library-summary.tsx      # Statistics dashboard
│   └── upload-dialog.tsx        # File upload interface
│
├── lib/                         # Core Libraries
│   ├── auth.ts                  # Authentication helpers
│   ├── env.ts                   # Environment validation
│   ├── gemini.ts                # Google AI integration
│   ├── supabase.ts              # Supabase client (client-side)
│   ├── supabase-server.ts       # Supabase client (server-side)
│   └── utils.ts                 # Utility functions
│
├── hooks/                       # React Hooks
│   └── use-files.ts             # File management hook
│
├── types/                       # TypeScript Definitions
│   └── index.ts                 # Type definitions
│
├── database/                    # Database Files
│   └── schema.sql               # PostgreSQL schema with pgvector
│
├── docs/                        # Documentation
│   ├── CHANGELOG.md             # Version history
│   ├── FEATURES.md              # Feature overview
│   ├── FILTERING_GUIDE.md       # Filtering system guide
│   ├── PROJECT_STRUCTURE.md     # This file
│   ├── UPLOAD_FLOW.md           # Upload process details
│   └── VERCEL_DEPLOYMENT.md     # Deployment guide
│
├── scripts/                     # Utility Scripts
│   ├── check-env.js             # Verify environment variables
│   ├── test-deployment.js       # Test deployed site
│   ├── test-gemini.js           # Test Google AI API
│   └── verify-supabase.js       # Test Supabase connection
│
├── public/                      # Static Assets
│   └── (static files)
│
├── .env.local                   # Environment variables (not in git)
├── .env.example                 # Example environment file
├── .gitignore                   # Git ignore rules
├── components.json              # shadcn/ui configuration
├── eslint.config.mjs            # ESLint configuration
├── middleware.ts                # Next.js middleware
├── next.config.ts               # Next.js configuration
├── next-env.d.ts                # Next.js TypeScript definitions
├── package.json                 # Dependencies and scripts
├── package-lock.json            # Locked dependencies
├── postcss.config.mjs           # PostCSS configuration
├── README.md                    # Main documentation
└── tsconfig.json                # TypeScript configuration
```

## Key Directories Explained

### `/app` - Application Code

**Purpose:** Next.js App Router directory containing all pages and API routes.

**Structure:**
- `api/` - Backend serverless functions
- `dashboard/` - Main application UI
- `login/` - Authentication pages
- Root files - Landing page and layouts

### `/app/api` - Backend API Routes

**Purpose:** Serverless functions that handle backend logic.

**Key Endpoints:**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/upload` | POST | Upload file + AI analysis |
| `/api/files` | GET | List user's files |
| `/api/files/[id]` | GET/PATCH/DELETE | Single file operations |
| `/api/search` | POST | Semantic search |
| `/api/library-summary` | POST | Generate AI summary |
| `/api/retry-analysis` | POST | Retry failed analysis |
| `/api/health` | GET | Health check |
| `/api/debug` | GET | Debug info (dev only) |

### `/components` - React Components

**Purpose:** Reusable UI components.

**Categories:**

1. **UI Components** (`/ui`)
   - Base components from Radix UI
   - Styled with Tailwind CSS
   - Accessible and customizable

2. **Feature Components** (root)
   - `file-card.tsx` - Display file with thumbnail
   - `file-details-modal.tsx` - Full file viewer
   - `filter-panel.tsx` - Tag/topic filtering
   - `library-summary.tsx` - Statistics dashboard
   - `upload-dialog.tsx` - Upload interface

### `/lib` - Core Libraries

**Purpose:** Core functionality and integrations.

**Key Files:**

- **`gemini.ts`** - Google AI integration
  - `analyzeImageWithGemini()`
  - `analyzeVideoWithGemini()`
  - `analyzePDFWithGemini()`
  - `analyzeDocumentWithGemini()`
  - `generateEmbeddingWithGemini()`

- **`supabase.ts`** - Client-side Supabase
  - Browser-safe client
  - Used in components

- **`supabase-server.ts`** - Server-side Supabase
  - Service role access
  - Used in API routes

- **`auth.ts`** - Authentication helpers
  - `getCurrentUser()`
  - `signIn()`
  - `signUp()`
  - `signOut()`

### `/database` - Database Files

**Purpose:** Database schema and migrations.

**Files:**
- `schema.sql` - Complete PostgreSQL schema
  - Tables, indexes, RLS policies
  - pgvector setup
  - Helper functions

### `/docs` - Documentation

**Purpose:** Additional documentation files.

**Files:**
- `CHANGELOG.md` - Version history
- `FEATURES.md` - Complete feature list
- `FILTERING_GUIDE.md` - How to use filters
- `UPLOAD_FLOW.md` - Upload process details
- `VERCEL_DEPLOYMENT.md` - Deployment guide
- `PROJECT_STRUCTURE.md` - This file

### `/scripts` - Utility Scripts

**Purpose:** Helper scripts for development and testing.

**Scripts:**

| Script | Purpose | Usage |
|--------|---------|-------|
| `check-env.js` | Verify environment variables | `npm run check-env` |
| `verify-supabase.js` | Test Supabase connection | `npm run verify-supabase` |
| `test-gemini.js` | Test Google AI API | `npm run test-gemini` |
| `test-deployment.js` | Test deployed site | `npm run test-deployment <url>` |

## File Naming Conventions

### Components
- **PascalCase** for component files: `FileCard.tsx`
- **kebab-case** for UI components: `file-card.tsx`
- **Descriptive names**: `file-details-modal.tsx` not `modal.tsx`

### API Routes
- **kebab-case** for directories: `retry-analysis/`
- **route.ts** for API handlers
- **[id]** for dynamic routes

### Libraries
- **kebab-case** for files: `supabase-server.ts`
- **Descriptive names**: `gemini.ts` not `ai.ts`

### Documentation
- **UPPERCASE** for main docs: `README.md`
- **UPPERCASE** for guides: `FILTERING_GUIDE.md`
- **kebab-case** for specific docs: `project-structure.md`

## Code Organization Patterns

### API Routes

```typescript
// app/api/[endpoint]/route.ts
import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function POST(request: Request) {
  // 1. Parse request
  // 2. Validate user
  // 3. Process data
  // 4. Return response
}
```

### Components

```typescript
// components/[component].tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface ComponentProps {
  // Props definition
}

export function Component({ ...props }: ComponentProps) {
  // Component logic
  return (
    // JSX
  );
}
```

### Libraries

```typescript
// lib/[library].ts
export async function functionName(params: Type): Promise<ReturnType> {
  // Implementation
}
```

## Import Paths

### Absolute Imports

Using `@/` prefix for absolute imports:

```typescript
import { Button } from '@/components/ui/button';
import { createServerClient } from '@/lib/supabase-server';
import { FileMetadata } from '@/types';
```

### Relative Imports

Only for closely related files:

```typescript
import { helper } from './utils';
```

## Environment Variables

### Client-Side (Public)

Prefix with `NEXT_PUBLIC_`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### Server-Side (Private)

No prefix:

```env
SUPABASE_SERVICE_ROLE_KEY=...
GOOGLE_AI_API_KEY=...
```

## Build Output

### Development

```bash
npm run dev
# Runs on http://localhost:3000
# Hot reload enabled
# Source maps included
```

### Production

```bash
npm run build
# Creates .next/ directory
# Optimized bundles
# Static pages pre-rendered
```

## Dependencies

### Core Dependencies

- **next** - React framework
- **react** - UI library
- **typescript** - Type safety
- **@supabase/supabase-js** - Supabase client
- **@google/generative-ai** - Google AI SDK

### UI Dependencies

- **@radix-ui/react-*** - Accessible components
- **tailwindcss** - Styling
- **lucide-react** - Icons
- **sonner** - Toast notifications

### Development Dependencies

- **eslint** - Code linting
- **@types/*** - TypeScript types

## Git Workflow

### Ignored Files

- `.env.local` - Environment variables
- `.next/` - Build output
- `node_modules/` - Dependencies
- `.vscode/` - Editor settings

### Tracked Files

- Source code (`app/`, `components/`, `lib/`)
- Configuration files
- Documentation
- Database schema
- Example environment file

## Deployment Structure

### Vercel Deployment

```
Production Build
├── Static Pages (○)
│   ├── /
│   ├── /login
│   └── /dashboard
│
└── Serverless Functions (ƒ)
    ├── /api/upload
    ├── /api/search
    ├── /api/files
    └── ...
```

### Environment

- **Development:** `.env.local`
- **Production:** Vercel environment variables

## Best Practices

### File Organization

1. **Group by feature** - Related files together
2. **Separate concerns** - UI, logic, data
3. **Consistent naming** - Follow conventions
4. **Clear hierarchy** - Logical structure

### Code Organization

1. **Single responsibility** - One purpose per file
2. **Reusable components** - DRY principle
3. **Type safety** - Use TypeScript
4. **Error handling** - Try/catch blocks

### Documentation

1. **README first** - Main documentation
2. **Inline comments** - Complex logic
3. **Type definitions** - Self-documenting
4. **Separate guides** - Detailed topics

---

**Last Updated:** December 2024
