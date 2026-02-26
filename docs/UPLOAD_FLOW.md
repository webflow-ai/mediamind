# Upload Flow Documentation

Complete guide to the improved upload and analysis flow.

## Overview

The upload system now provides real-time feedback through toast notifications and visual indicators, making it clear what's happening at each stage.

## Upload Stages

### 1. File Selection
**User Action:** Drag & drop or click to select files

**UI Feedback:**
- Drop zone highlights on drag
- Selected files appear in list
- File size validation (max 100MB)
- Oversized files are filtered out with error toast

### 2. Upload Initiation
**User Action:** Click "Upload" button

**What Happens:**
- Modal closes immediately
- Skeleton loading cards appear in grid
- Toast notification: "📤 Uploading [filename]..."

**UI State:**
- Skeleton cards show with spinning loader
- "Uploading..." text displayed
- Grid updates to show uploading files

### 3. File Upload
**Duration:** 2-10 seconds (depends on file size and network)

**Process:**
- File uploads to Supabase Storage
- Database record created with "analyzing" status
- Server validates file and creates entry

**Toast Updates:**
- Shows current file being uploaded
- One toast per file

**Errors:**
- Network errors
- Storage errors
- File too large
- Invalid file type

**Error Handling:**
- Toast shows: "❌ [filename] - [error message]"
- Console logs detailed error
- Skeleton disappears for failed file
- Other files continue uploading

### 4. AI Analysis
**Duration:** 10-30 seconds (depends on file type and size)

**Process:**
- Gemini 2.5 Flash analyzes content
- Extracts description, tags, topics
- Generates embeddings (if quota available)
- Updates database with results

**Toast Updates:**
- "🤖 Analyzing [filename]..."
- Polls every 5 seconds for status

**Status Polling:**
- Checks file status every 5 seconds
- Max 24 attempts (2 minutes total)
- Stops when status is "ready" or "failed"

**Errors:**
- AI API errors
- Quota exceeded
- Timeout (> 2 minutes)
- Analysis failures

**Error Handling:**
- Toast shows: "❌ [filename] - Analysis failed"
- Console logs error details
- File marked as "failed" in database
- Retry button appears on file card

### 5. Completion
**Success:**
- Toast shows: "✅ [filename] ready!"
- Skeleton disappears
- Actual file card appears
- Shows thumbnail, description, tags

**Failure:**
- Toast shows error message
- Skeleton disappears
- File may appear with "failed" status
- Retry button available

### 6. Summary
**After All Files:**
- Summary toast appears:
  - "🎉 All X file(s) uploaded and analyzed!" (all success)
  - "⚠️ X succeeded, Y failed" (mixed results)
  - "❌ All X file(s) failed to upload" (all failed)

**Dashboard Updates:**
- File list refreshes
- New files appear in grid
- Filters update with new tags/topics
- Library summary updates

## Toast Notifications

### Upload Stage
```
📤 Uploading filename.jpg...
```

### Analysis Stage
```
🤖 Analyzing filename.jpg...
```

### Success
```
✅ filename.jpg ready!
```

### Errors
```
❌ filename.jpg - [error message]
```

### Summary
```
🎉 All 5 file(s) uploaded and analyzed!
⚠️ 3 succeeded, 2 failed
❌ All 3 file(s) failed to upload
```

## Error Messages

### Upload Errors

**File Too Large:**
```
❌ filename.jpg - File size exceeds 100MB limit. Your file is 150.5MB.
```

**Storage Error:**
```
❌ filename.jpg - Storage error: Failed to upload file. Check if bucket 'media-files' exists.
```

**Network Error:**
```
❌ filename.jpg - Network error: Failed to fetch
```

**Database Error:**
```
❌ filename.jpg - Database error: Failed to save file metadata.
```

### Analysis Errors

**AI API Error:**
```
❌ filename.jpg - Analysis failed
```

**Timeout:**
```
⏱️ filename.jpg - Analysis timeout
```

**Quota Exceeded:**
```
❌ filename.jpg - API quota exceeded
```

## Console Logging

### Upload Start
```javascript
[Upload] Starting upload for: filename.jpg
```

### Upload Success
```javascript
[Upload] File uploaded to storage: filename.jpg
[Upload] Database record created: abc-123-def
```

### Upload Failure
```javascript
[Upload Failed] filename.jpg: {
  status: 500,
  error: "Storage error",
  response: {...}
}
```

### Analysis Progress
```javascript
[Analysis] filename.jpg - Still analyzing (attempt 3/24)
```

### Analysis Complete
```javascript
[Analysis Complete] filename.jpg - Ready
```

### Analysis Failed
```javascript
[Analysis Failed] filename.jpg - Status: failed
[Analysis Timeout] filename.jpg - Exceeded 120 seconds
```

### Summary
```javascript
[Upload Summary] Failed files: [
  { name: "file1.jpg", error: "Storage error" },
  { name: "file2.mp4", error: "Analysis timeout" }
]
```

## Visual Indicators

### Skeleton Loading
- Appears immediately after clicking "Upload"
- Shows spinning loader with "Uploading..." text
- Matches file card dimensions
- Disappears when file is ready or failed

### File Card States

**Analyzing:**
- Overlay with spinner
- "Analyzing..." text
- Semi-transparent background

**Ready:**
- Normal display
- Thumbnail visible
- Description and tags shown

**Failed:**
- Red overlay
- "Retry Analysis" button
- Error indicator

## Timeout Handling

### Upload Timeout
- Vercel free tier: 10 seconds
- Vercel Pro: 60 seconds
- If exceeded, upload fails with timeout error

### Analysis Timeout
- Max polling time: 2 minutes (24 attempts × 5 seconds)
- After timeout:
  - Toast shows timeout error
  - File marked as failed
  - Retry button appears

## Error Recovery

### Automatic Retry
- None (to avoid quota waste)
- User must manually retry

### Manual Retry
1. Click "Retry Analysis" button on failed file
2. New analysis attempt starts
3. Toast shows progress
4. File updates when complete

### Retry API Endpoint
```
POST /api/retry-analysis
Body: { fileId: "abc-123" }
```

## Performance Considerations

### Parallel Uploads
- Files upload sequentially (one at a time)
- Prevents overwhelming the server
- Easier to track progress

### Polling Frequency
- Every 5 seconds
- Balances responsiveness and API calls
- Stops when all files complete

### Skeleton Count
- Matches number of uploading files
- Updates as files complete
- Prevents UI jumping

## Best Practices

### For Users

1. **Upload smaller batches** - 5-10 files at a time
2. **Check file sizes** - Keep under 50MB for faster processing
3. **Wait for completion** - Don't refresh during upload
4. **Check console** - If errors occur, check browser console
5. **Retry failed files** - Use retry button for failed analyses

### For Developers

1. **Monitor console logs** - Check for error patterns
2. **Check Vercel logs** - Server-side errors appear there
3. **Verify API quotas** - Google AI has daily limits
4. **Test with small files** - Faster iteration during development
5. **Handle edge cases** - Network failures, timeouts, etc.

## Troubleshooting

### Files Stuck on "Uploading"
**Cause:** Network issue or server timeout

**Solution:**
- Check network connection
- Refresh page
- Try smaller files
- Check Vercel function logs

### Files Stuck on "Analyzing"
**Cause:** AI processing taking too long or failed

**Solution:**
- Wait up to 2 minutes
- Check Google AI quota
- Click retry button if timeout occurs
- Check console for errors

### No Toast Notifications
**Cause:** Toast library not initialized

**Solution:**
- Check browser console for errors
- Verify Sonner is installed
- Refresh page

### Skeleton Never Disappears
**Cause:** Upload count not reset

**Solution:**
- Refresh page
- Check console for errors
- Verify onUploadStart callback

## API Integration

### Upload Endpoint
```typescript
POST /api/upload
Content-Type: multipart/form-data

Body:
- file: File
- userId: string

Response:
{
  success: boolean,
  file?: FileMetadata,
  error?: string
}
```

### Files Endpoint (for polling)
```typescript
GET /api/files?userId={userId}

Response:
{
  files: FileMetadata[]
}
```

### Retry Endpoint
```typescript
POST /api/retry-analysis
Content-Type: application/json

Body:
{
  fileId: string
}

Response:
{
  success: boolean,
  file?: FileMetadata,
  error?: string
}
```

## Future Improvements

### Planned
- [ ] Parallel uploads (with concurrency limit)
- [ ] Resume failed uploads
- [ ] Batch retry for multiple failed files
- [ ] Progress bar for individual files
- [ ] Estimated time remaining
- [ ] Cancel upload button
- [ ] Upload queue management

### Under Consideration
- [ ] Background uploads (service worker)
- [ ] Offline queue
- [ ] Automatic retry with exponential backoff
- [ ] Upload analytics
- [ ] Bandwidth throttling
- [ ] Chunk uploads for large files

---

**Related Documentation:**
- `README.md` - General overview
- `QUICK_START.md` - Getting started
- `VERCEL_TROUBLESHOOTING.md` - Deployment issues
- `FEATURES.md` - All features
