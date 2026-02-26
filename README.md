# MediaMind - AI-Powered Media Library

An intelligent media organization system that automatically analyzes, tags, and categorizes your files using AI. Upload images, videos, or documents and let AI do the work.

## 🎥 Walkthrough Video

**[Watch Demo on YouTube →](https://youtu.be/w_B33aT1PqE)**

## Table of Contents

- [Features](#features)
- [How to Run the Application](#how-to-run-the-application)
- [How to Use the System](#how-to-use-the-system)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Documentation](#documentation)

---

## Features

- **AI-Powered Analysis** - Automatic tagging, descriptions, and topic extraction
- **Semantic Search** - Search by meaning, not just keywords
- **Advanced Filtering** - Filter by file type, tags, and topics
- **File Management** - Upload, view, edit, download, and delete files
- **Real-Time Processing** - Watch files analyze in real-time with status updates
- **Secure Authentication** - User accounts with isolated data
- **Modern UI** - Clean, responsive interface with dark mode support

---

## How to Run the Application

### Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** installed ([Download](https://nodejs.org/))
- A **Supabase account** (free tier works) - [Sign up](https://supabase.com)
- A **Google AI API key** - [Get one here](https://aistudio.google.com/app/apikey)

### Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-media-library-v1

# Install dependencies
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google AI Configuration
GOOGLE_AI_API_KEY=AIzaSy...
```

**Where to find these:**

1. **Supabase Keys:**
   - Go to your Supabase project dashboard
   - Navigate to Settings → API
   - Copy the Project URL, anon/public key, and service_role key

2. **Google AI Key:**
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Click "Create API Key"
   - Copy the generated key

### Step 3: Set Up the Database

1. Go to your Supabase project dashboard
2. Click **SQL Editor** in the sidebar
3. Click **New Query**
4. Copy the contents from `database/schema.sql` (see below)
5. Paste and click **Run**

This creates:
- `files` table with vector support
- Row Level Security (RLS) policies
- Performance indexes

**Database Schema:**

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create files table
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  tags TEXT[],
  topics TEXT[],
  embedding vector(768),
  processing_status TEXT DEFAULT 'analyzing',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS files_user_id_idx ON files(user_id);
CREATE INDEX IF NOT EXISTS files_created_at_idx ON files(created_at DESC);
CREATE INDEX IF NOT EXISTS files_processing_status_idx ON files(processing_status);
CREATE INDEX IF NOT EXISTS files_embedding_idx ON files USING ivfflat (embedding vector_cosine_ops);

-- Enable Row Level Security
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own files" ON files FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own files" ON files FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own files" ON files FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own files" ON files FOR DELETE USING (auth.uid() = user_id);
```

### Step 4: Create Storage Bucket

1. In Supabase dashboard, go to **Storage**
2. Click **New bucket**
3. Name it: `media-files` (exact name required)
4. Make it **public**
5. Click **Create bucket**

### Step 5: Run the Application

```bash
# Development mode
npm run dev

# The app will be available at http://localhost:3000
```

### Step 6: Build for Production (Optional)

```bash
# Build the application
npm run build

# Run production server
npm start
```

### Verify Installation

Run these commands to verify everything is set up correctly:

```bash
# Check environment variables
npm run check-env

# Verify Supabase connection
npm run verify-supabase

# Test Google AI API
npm run test-gemini
```

---

## How to Use the System

### 1. Register and Log In

**First Time Users:**

1. Open the application at `http://localhost:3000`
2. Click **"Get Started"** or **"Sign Up"**
3. Enter your email and password
4. Click **"Create Account"**
5. You'll be automatically logged in and redirected to the dashboard

**Returning Users:**

1. Click **"Sign In"**
2. Enter your email and password
3. Click **"Sign In"**
4. You'll be redirected to your dashboard

### 2. Upload Files

**Supported File Types:**
- **Images:** JPG, PNG, GIF, WebP
- **Videos:** MP4, MOV, WebM
- **Documents:** PDF, TXT, MD
- **Audio:** MP3, WAV (metadata only)

**Maximum file size:** 100MB per file

**How to Upload:**

1. Click the **"Upload File"** button in the top right
2. Either:
   - **Drag and drop** files into the upload area
   - **Click** the upload area to browse and select files
3. Selected files will appear in a list
4. Click **"Upload X files"** button
5. The upload modal will close immediately

**What Happens Next:**

- Skeleton loading cards appear in your dashboard
- Toast notifications show progress:
  - 📤 **"Uploading filename..."** - File is being uploaded
  - 🤖 **"Analyzing filename..."** - AI is processing the file
  - ✅ **"filename ready!"** - File is complete and ready to view

**Upload Status:**

- **Uploading** (2-10 seconds): File is being saved to storage
- **Analyzing** (10-30 seconds): AI is extracting information
- **Ready**: File is complete with description and tags
- **Failed**: Something went wrong (retry button will appear)

### 3. View AI Analysis Results

Once a file is analyzed, you'll see:

**On the File Card:**
- **Thumbnail** - Preview of the file
- **Description** - One-sentence summary of the content
- **Tags** - Keywords extracted from the file (first 3 shown)
- **Upload Date** - When the file was added

**To See Full Details:**

1. Click on any file card
2. A modal opens showing:
   - **Full-size preview** (for images/videos)
   - **Complete description**
   - **All tags** - Click to filter by that tag
   - **All topics** - Broader categories
   - **File metadata** - Name, type, size, date
   - **Actions** - Download, edit, delete

### 4. Search for Files

**Natural Language Search:**

The search understands meaning, not just exact words.

**How to Search:**

1. Click the search box at the top
2. Type your query in natural language
3. Press **Enter** or click search

**Example Searches:**

- "beach photos" → Finds images of beaches, oceans, coastlines
- "work documents" → Finds reports, presentations, spreadsheets
- "happy moments" → Finds celebrations, smiles, parties
- "nature videos" → Finds outdoor scenes, wildlife, landscapes
- "tutorial" → Finds educational content

**How It Works:**

- Your query is sent to Google's Gemini AI
- AI understands the context and meaning
- Results are ranked by relevance
- If AI fails, falls back to text-based search

**Clear Search:**

- Click the **"Clear"** button to return to all files

### 5. Filter Files

**Filter by File Type (Sidebar):**

Located in the left sidebar:
- **All Files** - Show everything
- **Images** - Photos and graphics only
- **Videos** - Video files only
- **Documents** - PDFs and text files only

Click any option to filter instantly.

**Filter by Tags:**

Tags are specific keywords extracted by AI.

1. Scroll to the filter section below the library summary
2. Click any **tag badge** to filter files with that tag
3. Click multiple tags to see files with any of those tags
4. Click the **X** on a tag to remove that filter

**Filter by Topics:**

Topics are broader categories identified by AI.

1. In the filter section, find the **Topics** area
2. Click any **topic badge** to filter
3. Combine with tags for precise filtering
4. Click **"Clear all"** to reset all filters

**Combining Filters:**

You can combine different filter types:

Example:
- Select **"Images"** (file type)
- Click **"nature"** (tag)
- Click **"photography"** (topic)
- Result: Nature photography images

**Active Filters:**

- Active filters appear at the top with an **X** button
- Click **X** to remove a specific filter
- Click **"Clear all"** to remove all filters
- File count shows: "15 files (filtered from 50)"

### 6. Edit File Information

**To Edit:**

1. Click on a file card to open details
2. Click in the **description** field to edit
3. Click in the **tags** field to add/remove tags
4. Click **"Save Changes"** button
5. Changes are saved immediately

**What You Can Edit:**

- Description text
- Tags (add or remove)
- Topics (add or remove)

**What You Cannot Edit:**

- File name
- File type
- Upload date
- AI confidence scores

### 7. Download Files

**Method 1: From File Card**

1. Hover over a file card
2. Click the **three dots** (⋮) menu
3. Select **"Download"** or **"Open"**

**Method 2: From Details Modal**

1. Click a file to open details
2. Click the **"Download"** button at the bottom
3. File opens in a new tab or downloads

### 8. Delete Files

**To Delete:**

1. Hover over a file card
2. Click the **three dots** (⋮) menu
3. Select **"Delete"**
4. Confirm deletion in the dialog
5. File is removed from storage and database

**Note:** Deletion is permanent and cannot be undone.

### 9. View Library Summary

At the top of your dashboard, you'll see:

**Statistics Cards:**
- Total files count
- Images count
- Videos count
- Documents count
- Audio count

**AI Summary:**
- A witty, AI-generated description of your entire library
- Updates automatically when you add files
- Personalized to your content

### 10. Retry Failed Analyses

If a file fails to analyze:

1. Look for files with a red overlay
2. Click the **"Retry Analysis"** button
3. AI will attempt to analyze again
4. Toast notifications show progress
5. File updates when complete

---

## How It Works

### AI Analysis Pipeline

When you upload a file, here's what happens behind the scenes:

**Step 1: Upload to Storage**
- File is uploaded to Supabase Storage
- Stored in the `media-files` bucket
- Given a unique, unguessable URL
- Takes 2-10 seconds depending on file size

**Step 2: Database Record Creation**
- A record is created in the `files` table
- Status set to "analyzing"
- Basic metadata stored (name, type, size)
- User ID linked for privacy

**Step 3: AI Analysis**
- File is sent to Google's Gemini 2.5 Flash model
- AI analyzes the content:
  - **Images:** Identifies objects, scenes, people, colors
  - **Videos:** Analyzes scenes, actions, subjects
  - **Documents:** Reads text, extracts key concepts
  - **PDFs:** Understands structure, headings, content
- Takes 10-30 seconds depending on complexity

**Step 4: Information Extraction**
- **Description:** One-sentence summary (max 15 words)
- **Tags:** 5-10 specific keywords
- **Topics:** 3-5 broader categories
- All in JSON format for structured storage

**Step 5: Vector Embedding Generation**
- Description and tags are combined
- Sent to Gemini embedding-001 model
- Converted to a 768-dimension vector
- Used for semantic search
- May fail if API quota exceeded (search still works)

**Step 6: Database Update**
- Description, tags, and topics saved
- Vector embedding stored (if generated)
- Status changed to "ready"
- File appears in your dashboard

### How Descriptions and Tags Are Generated

**AI Prompt Engineering:**

The system uses carefully crafted prompts to ensure quality:

```
Analyze this [image/video/document] and provide:
- short_description: ONE sentence (max 15 words)
- tags: 5-10 relevant keywords
- topics: 3-5 main themes

Focus on actual content, not filenames.
```

**Quality Control:**

- AI is instructed to analyze actual content
- Filenames are ignored
- Descriptions are concise and informative
- Tags are specific and relevant
- Topics are broader categories

**Example:**

For a beach sunset photo:
- **Description:** "Golden sunset over ocean with palm trees and calm waves"
- **Tags:** sunset, beach, ocean, palm trees, golden hour, tropical, waves, sky
- **Topics:** nature, photography, travel

### How Semantic Search Works

**Traditional Search (Keyword Matching):**
- Searches for exact words
- "beach" only finds files with "beach" in description
- Misses related content

**Semantic Search (Meaning-Based):**
- Understands context and intent
- "beach" finds: ocean, coastline, shore, seaside, tropical
- Finds related concepts

**The Process:**

1. **User enters query:** "happy moments"
2. **Query sent to Gemini AI:** AI understands the meaning
3. **AI matches against files:** Looks at descriptions and tags
4. **Contextual matching:** Finds birthdays, celebrations, smiles, parties
5. **Results ranked:** Most relevant first
6. **Fallback:** If AI fails, uses text search

**Why It's Better:**

- Finds files even if exact words don't match
- Understands synonyms and related concepts
- Works with natural language queries
- More intuitive than keyword search

### Upload Status Flow

Files go through three stages:

**1. Uploading (📤)**
- **Duration:** 2-10 seconds
- **What's happening:** File being saved to Supabase Storage
- **Visual:** Skeleton card with spinner
- **Toast:** "📤 Uploading filename..."

**2. Analyzing (🤖)**
- **Duration:** 10-30 seconds
- **What's happening:** AI processing the file
- **Visual:** Skeleton card with spinner
- **Toast:** "🤖 Analyzing filename..."
- **Polling:** Checks status every 5 seconds

**3. Ready (✅)**
- **Duration:** Instant
- **What's happening:** File is complete
- **Visual:** Full file card with thumbnail
- **Toast:** "✅ filename ready!"
- **Display:** Description and tags visible

**Failed (❌)**
- **What's happening:** Something went wrong
- **Visual:** Red overlay with retry button
- **Toast:** "❌ filename - [error message]"
- **Action:** Click retry to try again

### Background Processing

**Synchronous Processing:**

- Upload and analysis happen in the same request
- Ensures completion before timeout
- Works within Vercel's serverless limits

**Status Polling:**

- Dashboard checks file status every 5 seconds
- Only when files are "analyzing"
- Stops when all files are "ready" or "failed"
- Automatic UI updates

**Timeout Handling:**

- Maximum analysis time: 2 minutes
- If exceeded, file marked as "failed"
- Retry button appears
- Error logged for debugging

**No Background Jobs:**

- All processing happens during upload
- No separate worker processes
- Simpler architecture
- Easier to debug

### Data Privacy and Security

**User Isolation:**

- Each user has a unique ID
- Files are linked to user ID
- Row Level Security (RLS) enforced
- Users can only see their own files

**Database Security:**

- PostgreSQL with RLS policies
- Queries automatically filtered by user
- No way to access other users' data
- Server validates user on every request

**Storage Security:**

- Files stored in user-specific folders
- URLs are unguessable (random IDs)
- Public bucket but private URLs
- No directory listing

**Authentication:**

- Supabase Auth handles login
- Secure JWT tokens
- Tokens expire automatically
- Session management built-in

**API Security:**

- All API routes validate user
- Service role key never exposed to client
- Environment variables kept secret
- CORS configured properly

**What's Private:**

- Your files and their URLs
- Your descriptions and tags
- Your search history
- Your account information

**What's Shared:**

- Nothing! All data is private to your account

---

## Project Structure

```
ai-media-library-v1/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes (backend)
│   │   ├── upload/              # File upload + AI processing
│   │   ├── search/              # Semantic search
│   │   ├── files/               # CRUD operations
│   │   ├── library-summary/     # AI library overview
│   │   └── retry-analysis/      # Retry failed analyses
│   ├── dashboard/               # Main dashboard page
│   ├── login/                   # Authentication page
│   └── page.tsx                 # Landing page
│
├── components/                   # React components (frontend)
│   ├── ui/                      # Reusable UI components
│   ├── file-card.tsx            # File display card
│   ├── file-details-modal.tsx   # File viewer/editor
│   ├── filter-panel.tsx         # Tag/topic filtering
│   ├── library-summary.tsx      # Stats dashboard
│   └── upload-dialog.tsx        # Upload interface
│
├── lib/                         # Utility libraries
│   ├── gemini.ts                # Google AI integration
│   ├── supabase.ts              # Supabase client
│   ├── supabase-server.ts       # Server-side Supabase
│   └── auth.ts                  # Authentication helpers
│
├── hooks/                       # React hooks
│   └── use-files.ts             # File management hook
│
├── types/                       # TypeScript types
│   └── index.ts                 # Type definitions
│
├── database/                    # Database files
│   └── schema.sql               # Database schema
│
├── docs/                        # Documentation
│   ├── FEATURES.md              # Feature overview
│   ├── FILTERING_GUIDE.md       # Filtering system
│   ├── UPLOAD_FLOW.md           # Upload process
│   ├── VERCEL_DEPLOYMENT.md     # Deployment guide
│   └── CHANGELOG.md             # Version history
│
├── scripts/                     # Utility scripts
│   ├── check-env.js             # Verify environment
│   ├── verify-supabase.js       # Test Supabase
│   └── test-gemini.js           # Test Google AI
│
├── public/                      # Static assets
├── .env.local                   # Environment variables (not in git)
├── .env.example                 # Example environment file
├── package.json                 # Dependencies
└── README.md                    # This file
```

**Key Directories:**

- **`app/api/`** - Backend API endpoints (serverless functions)
- **`app/dashboard/`** - Main application UI
- **`components/`** - Reusable React components
- **`lib/`** - Core functionality (AI, database, auth)
- **`database/`** - Database schema and migrations
- **`docs/`** - Additional documentation

---

## Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Styling
- **Radix UI** - Accessible components
- **Sonner** - Toast notifications

### Backend
- **Next.js API Routes** - Serverless functions
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Storage (file hosting)
  - Authentication
- **pgvector** - Vector similarity search

### AI & ML
- **Google Gemini 2.5 Flash** - Content analysis
- **Gemini embedding-001** - Vector embeddings (768-dim)

### Deployment
- **Vercel** - Hosting and serverless functions
- **Supabase Cloud** - Database and storage hosting

---

## Documentation

Additional documentation is available in the `docs/` folder:

- **[FEATURES.md](docs/FEATURES.md)** - Complete feature list with examples
- **[FILTERING_GUIDE.md](docs/FILTERING_GUIDE.md)** - How to use the filtering system
- **[UPLOAD_FLOW.md](docs/UPLOAD_FLOW.md)** - Detailed upload process
- **[VERCEL_DEPLOYMENT.md](docs/VERCEL_DEPLOYMENT.md)** - Deploy to production
- **[CHANGELOG.md](docs/CHANGELOG.md)** - Version history

---

## Troubleshooting

### Files Stuck on "Analyzing"

**Cause:** AI processing taking too long or failed

**Solution:**
- Wait up to 2 minutes
- Check Google AI API quota at [Google AI Studio](https://aistudio.google.com/)
- Click the "Retry Analysis" button
- Check browser console for errors

### Upload Fails

**Cause:** Storage bucket not configured or file too large

**Solution:**
- Verify `media-files` bucket exists in Supabase
- Ensure bucket is set to public
- Check file size is under 100MB
- Run `npm run verify-supabase`

### Search Not Working

**Cause:** No files analyzed or Supabase connection issue

**Solution:**
- Ensure at least one file has "ready" status
- Check browser console for errors
- Verify environment variables are set
- Try text-based search (fallback)

### Environment Variable Errors

**Cause:** Missing or incorrect environment variables

**Solution:**
- Run `npm run check-env` to verify
- Check `.env.local` file exists
- Ensure all 4 variables are set
- Restart dev server after changes

---

## Support

For issues or questions:

1. Check the [documentation](docs/)
2. Review browser console for errors
3. Check Vercel function logs (if deployed)
4. Verify environment variables
5. Test with diagnostic scripts

---

## License

MIT License - See LICENSE file for details.

---

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Built with ❤️ using Next.js, Supabase, and Google Gemini AI**
