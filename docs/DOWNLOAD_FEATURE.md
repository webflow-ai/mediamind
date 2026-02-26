# Download Feature Documentation

How the file download functionality works in MediaMind.

## Overview

MediaMind provides two ways to access your files:
1. **Open in New Tab** - View the file in your browser
2. **Download to Device** - Save the file to your computer

## Implementation

### File Card (Dashboard)

**Location:** `components/file-card.tsx`

**Actions Available:**
- Hover over any file card
- Click the three dots (⋮) menu
- Two options appear:
  - **Open** - Opens file in new browser tab
  - **Download** - Downloads file to your device

**Code:**
```typescript
const handleOpenInNewTab = () => {
  window.open(file.file_url, '_blank');
  toast.success('Opening file...');
};

const handleDownload = async () => {
  try {
    toast.loading('Downloading...', { id: 'download' });
    
    // Fetch the file
    const response = await fetch(file.file_url);
    const blob = await response.blob();
    
    // Create a download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    toast.success('Download started!', { id: 'download' });
  } catch (error) {
    console.error('Download error:', error);
    toast.error('Download failed', { id: 'download' });
  }
};
```

### File Details Modal

**Location:** `components/file-details-modal.tsx`

**Actions Available:**
- Click any file card to open details
- Two buttons at the bottom:
  - **Open** (outline button) - Opens in new tab
  - **Download** (primary button) - Downloads to device

**Same Implementation:**
- Uses the same `handleOpenInNewTab()` and `handleDownload()` functions
- Consistent behavior across the app

## How It Works

### Open in New Tab

**Process:**
1. User clicks "Open" button
2. `window.open(file.file_url, '_blank')` is called
3. Browser opens file in new tab
4. Toast notification: "Opening file..."

**Behavior by File Type:**
- **Images:** Display in browser
- **Videos:** Play in browser video player
- **PDFs:** Open in browser PDF viewer
- **Text files:** Display as text
- **Other files:** Browser may download automatically

### Download to Device

**Process:**
1. User clicks "Download" button
2. Toast shows: "Downloading..."
3. File is fetched from Supabase Storage
4. Blob is created from response
5. Temporary download link is created
6. Link is clicked programmatically
7. Browser's download manager takes over
8. Cleanup: Link removed, blob URL revoked
9. Toast shows: "Download started!"

**Technical Details:**

```typescript
// Step 1: Fetch file from URL
const response = await fetch(file.file_url);
const blob = await response.blob();

// Step 2: Create blob URL
const url = window.URL.createObjectURL(blob);

// Step 3: Create temporary link
const link = document.createElement('a');
link.href = url;
link.download = file.name; // Preserves original filename

// Step 4: Trigger download
document.body.appendChild(link);
link.click();

// Step 5: Cleanup
document.body.removeChild(link);
window.URL.revokeObjectURL(url);
```

## User Experience

### Toast Notifications

**Opening File:**
```
✅ Opening file...
```

**Downloading File:**
```
⏳ Downloading...
✅ Download started!
```

**Download Failed:**
```
❌ Download failed
```

### Browser Behavior

**Download Location:**
- Files download to browser's default download folder
- Usually: `C:\Users\[Username]\Downloads` (Windows)
- Or: `~/Downloads` (Mac/Linux)

**Download Manager:**
- Browser's download manager shows progress
- User can pause/resume/cancel
- User can open file after download

**Filename:**
- Original filename is preserved
- Example: `beach-sunset.jpg` stays `beach-sunset.jpg`

## Supported Browsers

### Chrome/Edge
- ✅ Open in new tab works
- ✅ Download works
- ✅ Shows download progress

### Firefox
- ✅ Open in new tab works
- ✅ Download works
- ✅ Shows download progress

### Safari
- ✅ Open in new tab works
- ✅ Download works
- ⚠️ May show security warning for some files

## File Type Behavior

### Images (JPG, PNG, GIF, WebP)

**Open:**
- Displays in browser
- Can zoom, save, share

**Download:**
- Saves to Downloads folder
- Can open with image viewer

### Videos (MP4, MOV, WebM)

**Open:**
- Plays in browser video player
- Has controls (play, pause, volume)
- Can fullscreen

**Download:**
- Saves to Downloads folder
- Can open with video player

### Documents (PDF, TXT, MD)

**Open:**
- PDF: Opens in browser PDF viewer
- TXT/MD: Displays as text

**Download:**
- Saves to Downloads folder
- Can open with appropriate app

### Audio (MP3, WAV)

**Open:**
- Plays in browser audio player
- Has controls

**Download:**
- Saves to Downloads folder
- Can open with music player

## Error Handling

### Network Errors

**Cause:** No internet connection or server down

**Behavior:**
- Toast: "Download failed"
- Console error logged
- User can retry

### CORS Errors

**Cause:** Supabase CORS not configured

**Solution:**
- Add your domain to Supabase allowed origins
- Check Supabase Storage settings

### Large Files

**Cause:** File too large for browser memory

**Behavior:**
- May fail silently
- Browser may show "Out of memory" error

**Solution:**
- Use "Open" instead for very large files
- Browser will stream instead of loading into memory

## Troubleshooting

### Download Doesn't Start

**Check:**
1. Browser allows downloads (not blocked)
2. Sufficient disk space
3. File URL is accessible
4. Network connection is stable

**Solution:**
- Try "Open" instead
- Check browser console for errors
- Verify file exists in Supabase Storage

### File Opens Instead of Downloads

**Cause:** Browser configured to open certain file types

**Solution:**
- This is expected for images, videos, PDFs
- Use "Download" button to force download
- Or right-click "Open" → "Save link as"

### Wrong Filename

**Cause:** Filename not preserved

**Solution:**
- Check `link.download = file.name` is set
- Verify `file.name` contains correct filename
- Browser may add numbers if file exists

### Download Fails for Large Files

**Cause:** Browser memory limit or timeout

**Solution:**
- Use "Open" for files > 50MB
- Browser will stream instead
- Or download directly from Supabase Storage URL

## Security Considerations

### CORS

Files must be accessible from your domain:
- Supabase Storage must allow your origin
- Check Settings → API → CORS in Supabase

### Authentication

Files are in public bucket but URLs are unguessable:
- URLs contain random IDs
- No directory listing
- Users can only see their own files in UI

### Blob URLs

Temporary blob URLs are cleaned up:
- `window.URL.revokeObjectURL(url)` called after download
- Prevents memory leaks
- URLs expire automatically

## Performance

### Small Files (< 10MB)

- Fast download
- Loads into memory
- Instant save

### Medium Files (10-50MB)

- May take a few seconds
- Shows loading toast
- Browser handles efficiently

### Large Files (> 50MB)

- May be slow
- Consider using "Open" instead
- Browser streams directly

## Mobile Behavior

### iOS Safari

- ✅ Open works
- ✅ Download works
- Files save to Files app

### Android Chrome

- ✅ Open works
- ✅ Download works
- Files save to Downloads folder

### Mobile Considerations

- Smaller storage space
- Slower network
- May prompt for location
- May require permissions

## Future Enhancements

### Planned

- [ ] Batch download (multiple files as ZIP)
- [ ] Download progress bar
- [ ] Resume failed downloads
- [ ] Custom download location
- [ ] Download history

### Under Consideration

- [ ] Direct Supabase Storage download (bypass blob)
- [ ] Streaming for large files
- [ ] Download queue
- [ ] Bandwidth throttling
- [ ] Download scheduling

## Testing

### Manual Testing

1. **Test Open:**
   - Click "Open" on an image
   - Should open in new tab
   - Should display correctly

2. **Test Download:**
   - Click "Download" on an image
   - Should show "Downloading..." toast
   - Should show "Download started!" toast
   - Check Downloads folder for file

3. **Test Different File Types:**
   - Image (JPG)
   - Video (MP4)
   - Document (PDF)
   - Text (TXT)

4. **Test Error Handling:**
   - Disconnect internet
   - Try to download
   - Should show error toast

### Automated Testing

```typescript
// Test download function
describe('handleDownload', () => {
  it('should download file', async () => {
    const mockFile = {
      file_url: 'https://example.com/file.jpg',
      name: 'test.jpg'
    };
    
    await handleDownload(mockFile);
    
    expect(toast.success).toHaveBeenCalledWith('Download started!');
  });
});
```

## Code Examples

### Basic Download

```typescript
const downloadFile = async (url: string, filename: string) => {
  const response = await fetch(url);
  const blob = await response.blob();
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(link.href);
};
```

### With Progress

```typescript
const downloadWithProgress = async (url: string, filename: string) => {
  const response = await fetch(url);
  const reader = response.body.getReader();
  const contentLength = +response.headers.get('Content-Length');
  
  let receivedLength = 0;
  const chunks = [];
  
  while(true) {
    const {done, value} = await reader.read();
    if (done) break;
    
    chunks.push(value);
    receivedLength += value.length;
    
    const progress = (receivedLength / contentLength) * 100;
    console.log(`Downloaded ${progress}%`);
  }
  
  const blob = new Blob(chunks);
  // ... rest of download code
};
```

### With Error Handling

```typescript
const safeDownload = async (url: string, filename: string) => {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const blob = await response.blob();
    
    if (blob.size === 0) {
      throw new Error('Empty file');
    }
    
    // ... download code
    
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Network error');
    } else {
      console.error('Download error:', error);
    }
    throw error;
  }
};
```

---

**Last Updated:** December 2024  
**Feature Status:** ✅ Implemented  
**Browser Support:** Chrome, Firefox, Safari, Edge
