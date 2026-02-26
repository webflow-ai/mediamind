# Vercel Deployment Guide

## 🚀 Quick Deploy to Vercel

### Prerequisites
- ✅ GitHub account
- ✅ Vercel account (free tier works)
- ✅ Supabase project set up
- ✅ Google AI API key

---

## Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - AI Media Library"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/ai-media-library.git
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy to Vercel

### Option A: Using Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

5. **Add Environment Variables** (CRITICAL):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GOOGLE_AI_API_KEY=AIzaSy...
```

6. Click "Deploy"
7. Wait 2-3 minutes ⏳
8. Your app is live! 🎉

### Option B: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts, then add environment variables:
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add GOOGLE_AI_API_KEY

# Deploy to production
vercel --prod
```

---

## Step 3: Configure Supabase for Production

### Update Supabase Settings

1. Go to Supabase Dashboard → Settings → API
2. Add your Vercel domain to **Allowed Origins**:
   ```
   https://your-app.vercel.app
   ```

3. Go to Authentication → URL Configuration
4. Add **Site URL**: `https://your-app.vercel.app`
5. Add **Redirect URLs**:
   ```
   https://your-app.vercel.app/dashboard
   https://your-app.vercel.app/login
   ```

---

## Step 4: Test Production Deployment

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Test signup/login
3. Upload a test file
4. Verify AI analysis works
5. Test search functionality

---

## Environment Variables Reference

| Variable | Where to Get | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API | ✅ Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API | ✅ Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API | ✅ Yes |
| `GOOGLE_AI_API_KEY` | Google AI Studio | ✅ Yes |

---

## Troubleshooting

### Quick Fixes

**Files stuck on "analyzing":**
- Check Vercel function logs for errors
- Verify Google AI API key is set
- Check API quota (1,500 requests/day free tier)
- Click "Retry Analysis" button on failed files

**Upload fails:**
- Ensure `media-files` bucket exists and is public
- Check file size is under 100MB
- Verify Supabase service role key

**Search not working:**
- Ensure files have completed analysis
- Check Supabase connection
- Verify NEXT_PUBLIC_SUPABASE_URL is correct

**Environment variable errors:**
- Add all 4 required variables in Vercel
- Apply to all environments (Production, Preview, Development)
- Redeploy after adding variables

### Detailed Troubleshooting

For comprehensive troubleshooting guides, see:
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Step-by-step deployment guide
- **[VERCEL_TROUBLESHOOTING.md](./VERCEL_TROUBLESHOOTING.md)** - Common issues and solutions

### Check Vercel Logs

1. Vercel Dashboard → Deployments
2. Click your deployment → Functions tab
3. Find `/api/upload` function
4. Look for error messages

Common log patterns:
- `[Upload] Starting upload request...` - Upload initiated ✓
- `[Gemini] Successfully parsed response` - AI completed ✓
- `GOOGLE_AI_API_KEY is not configured` - Missing API key ✗
- `quota exceeded` - API limit hit ✗

---

## Performance Optimization

### 1. Enable Caching
Vercel automatically caches static assets. No action needed!

### 2. Image Optimization
Next.js Image component is already optimized.

### 3. Database Indexing
Already configured in `supabase_complete_setup.sql`

### 4. API Rate Limiting
Consider adding rate limiting for production:
```typescript
// Add to API routes
import { Ratelimit } from "@upstash/ratelimit";
```

---

## Monitoring

### Vercel Analytics
1. Go to your project in Vercel
2. Click "Analytics" tab
3. Enable Web Analytics (free)

### Error Tracking
View errors in Vercel Dashboard:
- Functions → View logs
- Filter by error status codes

### Usage Monitoring
- **Supabase**: Dashboard → Database → Usage
- **Google AI**: https://ai.dev/usage
- **Vercel**: Dashboard → Usage

---

## Custom Domain (Optional)

1. Go to Vercel project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update Supabase redirect URLs with new domain

---

## Continuous Deployment

Vercel automatically deploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Add new feature"
git push

# Vercel automatically builds and deploys! 🚀
```

---

## Security Checklist

- [ ] Environment variables set in Vercel (not in code)
- [ ] Supabase RLS policies enabled
- [ ] Storage bucket policies configured
- [ ] CORS configured in Supabase
- [ ] Service role key kept secret
- [ ] API keys not exposed in client code

---

## Cost Estimate

### Free Tier Limits
- **Vercel**: 100GB bandwidth/month
- **Supabase**: 500MB database, 1GB storage
- **Google AI**: 1,500 requests/day

### Paid Plans (if needed)
- **Vercel Pro**: $20/month (unlimited bandwidth)
- **Supabase Pro**: $25/month (8GB database, 100GB storage)
- **Google AI**: Pay-as-you-go (~$0.02 per 1M tokens)

---

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## Success! 🎉

Your AI Media Library is now live on Vercel!

**Next Steps:**
1. Share your app URL
2. Monitor usage and errors
3. Add custom domain (optional)
4. Enable analytics
5. Gather user feedback

**Your app URL**: `https://your-app.vercel.app`
