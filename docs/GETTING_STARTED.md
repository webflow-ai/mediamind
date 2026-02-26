# Getting Started with MediaMind

Quick start guide to get MediaMind running in 10 minutes.

## 🎥 Walkthrough Video

**[Watch Demo on YouTube →](https://youtu.be/w_B33aT1PqE)**

## Prerequisites

Before you begin, make sure you have:

- ✅ **Node.js 18+** installed ([Download](https://nodejs.org/))
- ✅ **Git** installed
- ✅ A **Supabase account** ([Sign up free](https://supabase.com))
- ✅ A **Google AI API key** ([Get one free](https://aistudio.google.com/app/apikey))

## Quick Setup (10 Minutes)

### 1. Clone and Install (2 min)

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-media-library-v1

# Install dependencies
npm install
```

### 2. Get API Keys (3 min)

**Supabase:**
1. Go to [supabase.com](https://supabase.com) and create a project
2. Go to Settings → API
3. Copy these three values:
   - Project URL
   - anon/public key  
   - service_role key

**Google AI:**
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key

### 3. Configure Environment (1 min)

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GOOGLE_AI_API_KEY=AIzaSy...
```

### 4. Set Up Database (2 min)

1. Open your Supabase project
2. Click **SQL Editor** in sidebar
3. Click **New Query**
4. Copy contents from `database/schema.sql`
5. Paste and click **Run**

### 5. Create Storage Bucket (1 min)

1. In Supabase, go to **Storage**
2. Click **New bucket**
3. Name: `media-files`
4. Make it **public**
5. Click **Create**

### 6. Run the App (1 min)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Verify Setup

Run these commands to verify everything works:

```bash
# Check environment variables
npm run check-env

# Test Supabase connection
npm run verify-supabase

# Test Google AI API
npm run test-gemini
```

All three should pass ✅

## First Steps

### 1. Create an Account

1. Click "Get Started" or "Sign Up"
2. Enter email and password
3. Click "Create Account"
4. You'll be logged in automatically

### 2. Upload Your First File

1. Click "Upload File" button
2. Drag and drop an image (or click to browse)
3. Click "Upload 1 file"
4. Watch the magic happen!

**What to expect:**
- Modal closes immediately
- Skeleton card appears
- Toast shows: "📤 Uploading..."
- Then: "🤖 Analyzing..."
- Finally: "✅ filename ready!"
- File appears with description and tags

### 3. Try Semantic Search

1. Click the search box
2. Type something like "nature" or "happy"
3. Press Enter
4. See AI-powered results

### 4. Use Filters

1. Scroll down to see tags and topics
2. Click any tag to filter
3. Click any topic to filter
4. Combine multiple filters
5. Click "Clear all" to reset

## Common Issues

### "Missing environment variables"

**Fix:** 
- Check `.env.local` exists
- Verify all 4 variables are set
- Restart dev server

### "Storage error"

**Fix:**
- Verify bucket named `media-files` exists
- Make sure it's set to public
- Check Supabase Storage settings

### "Analysis failed"

**Fix:**
- Check Google AI API key is valid
- Verify you haven't exceeded quota (1,500/day free)
- Click "Retry Analysis" button

## Next Steps

### Learn More

- Read the [full README](../README.md)
- Check [FEATURES.md](FEATURES.md) for all features
- Review [FILTERING_GUIDE.md](FILTERING_GUIDE.md) for filtering
- See [UPLOAD_FLOW.md](UPLOAD_FLOW.md) for upload details

### Deploy to Production

When ready to deploy:

1. Read [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)
2. Push code to GitHub
3. Import to Vercel
4. Add environment variables
5. Deploy!

### Customize

Want to customize? Check out:

- `app/page.tsx` - Landing page
- `components/file-card.tsx` - File display
- `lib/gemini.ts` - AI prompts
- `app/globals.css` - Styling

## Tips

### For Best Results

1. **Use descriptive filenames** - Helps with organization
2. **Upload smaller batches** - 5-10 files at a time
3. **Keep files under 50MB** - Faster processing
4. **Wait for analysis** - Don't refresh during upload
5. **Use semantic search** - Try natural language queries

### Performance

- **First upload is slower** - Cold start on serverless
- **Subsequent uploads faster** - Functions stay warm
- **Large files take longer** - Be patient
- **Quota limits apply** - 1,500 requests/day free

### Troubleshooting

1. **Check browser console** - Look for errors
2. **Run diagnostic scripts** - Use npm run commands
3. **Check Supabase logs** - In dashboard
4. **Verify API quotas** - Google AI Studio
5. **Read documentation** - Check docs/ folder

## Support

Need help?

1. Check the [README](../README.md)
2. Review [documentation](.)
3. Check browser console
4. Run diagnostic scripts
5. Open an issue on GitHub

## What's Next?

Now that you're set up:

- ✅ Upload some files
- ✅ Try semantic search
- ✅ Use filters
- ✅ Edit file details
- ✅ Explore the dashboard

Enjoy using MediaMind! 🎉

---

**Estimated Setup Time:** 10 minutes  
**Difficulty:** Easy  
**Prerequisites:** Basic command line knowledge
