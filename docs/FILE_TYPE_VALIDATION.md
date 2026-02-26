# File Type Validation Guide

How MediaMind handles supported and unsupported file types.

## Supported File Types

### Images
- **JPEG/JPG** - `.jpg`, `.jpeg`
- **PNG** - `.png`
- **GIF** - `.gif`
- **WebP** - `.webp`
- **SVG** - `.svg`

**MIME Types:** `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/svg+xml`

### Videos
- **MP4** - `.mp4`
- **MOV** - `.mov` (QuickTime)
- **WebM** - `.webm`
- **AVI** - `.avi`

**MIME Types:** `video/mp4`, `video/quicktime`, `video/webm`, `video/x-msvideo`

### Documents
- **PDF** - `.pdf`
- **Text** - `.txt`
- **Markdown** - `.md`
- **Word** - `.doc`, `.docx`

**MIME Types:** `application/pdf`, `text/plain`, `text/markdown`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

### Audio
- **MP3** - `.mp3`
- **WAV** - `.wav`

**MIME Types:** `audio/mpeg`, `audio/wav`, `audio/mp3`

**Note:** Audio files only extract metadata, not full AI analysis.

## File Size Limits

- **Maximum:** 100MB per file
- **Recommended:** Under 50MB for faster processing
- **Minimum:** No minimum size

## How to Test Unsupported Files

### Method 1: Try to Upload

1. **Create or find an unsupported file:**
   - `.exe` - Executable
   - `.zip` - Archive
   - `.psd` - Photoshop
   - `.ai` - Illustrator
   - `.xls` - Excel
   - `.ppt` - PowerPoint
   - `.html` - HTML file
   - `.js` - JavaScript file

2. **Attempt to upload:**
   - Open MediaMind
   - Click "Upload File"
   - Try to select the unsupported file

3. **Expected behavior:**
   - File picker may not show the file (browser filter)
   - If you bypass the filter, you'll see an error toast

### Method 2: Drag and Drop

1. **Get an unsupported file** (e.g., `.exe`, `.zip`)

2. **Drag it to the upload area**

3. **Expected behavior:**
   - Toast error: "1 unsupported file type(s): filename.exe"
   - File is not added to the upload list
   - No upload happens

### Method 3: Multiple Files (Mixed)

1. **Select multiple files:**
   - 2 supported (e.g., `.jpg`, `.pdf`)
   - 2 unsupported (e.g., `.exe`, `.zip`)

2. **Drag or select all 4 files**

3. **Expected behavior:**
   - Toast error: "2 unsupported file type(s): file1.exe, file2.zip"
   - Toast success: "2 valid file(s) selected"
   - Only the 2 supported files are added
   - Upload button shows "Upload 2 files"

### Method 4: API Test (Advanced)

Test the API directly:

```bash
# Create a test file
echo "test" > test.exe

# Try to upload via API
curl -X POST http://localhost:3000/api/upload \
  -F "file=@test.exe" \
  -F "userId=your-user-id"
```

**Expected response:**
```json
{
  "success": false,
  "error": "Unsupported file type: application/x-msdownload. Supported: images, videos, PDFs, documents, audio."
}
```

## Validation Layers

MediaMind has **3 layers** of validation:

### Layer 1: Browser (Client-Side)

**Location:** HTML input `accept` attribute

```html
<input accept="image/*,video/*,.pdf,.doc,.docx,.txt" />
```

**Purpose:** 
- Filters file picker to show only supported types
- User-friendly (hides unsupported files)
- Can be bypassed by users

**Limitation:** 
- Not secure
- Users can still drag unsupported files

### Layer 2: JavaScript (Client-Side)

**Location:** `components/upload-dialog.tsx`

**Function:** `isFileTypeSupported()`

**Checks:**
1. MIME type validation
2. File extension validation (fallback)

**Behavior:**
- Validates on file selection
- Validates on drag and drop
- Shows error toast immediately
- Filters out unsupported files
- Allows valid files to proceed

**Code:**
```typescript
const isFileTypeSupported = (file: File): boolean => {
  const supportedTypes = [
    'image/jpeg', 'image/png', 'video/mp4', ...
  ];
  
  if (supportedTypes.includes(file.type)) {
    return true;
  }
  
  // Fallback to extension check
  const extension = file.name.split('.').pop()?.toLowerCase();
  const supportedExtensions = ['jpg', 'png', 'mp4', ...];
  
  return extension ? supportedExtensions.includes(extension) : false;
};
```

### Layer 3: Server (API Route)

**Location:** `app/api/upload/route.ts`

**Purpose:**
- Final security check
- Cannot be bypassed
- Validates before storage upload

**Checks:**
1. MIME type validation
2. File extension validation
3. Returns 400 error if unsupported

**Behavior:**
- Validates after file is received
- Logs unsupported attempts
- Returns error response
- Prevents storage upload

**Code:**
```typescript
const supportedTypes = [...];
const supportedExtensions = [...];

if (!isTypeSupported && !isExtensionSupported) {
  return NextResponse.json({ 
    success: false, 
    error: `Unsupported file type: ${file.type}` 
  }, { status: 400 });
}
```

## Error Messages

### Client-Side Errors

**Unsupported File Type:**
```
❌ 1 unsupported file type(s): document.exe
```

**Multiple Unsupported:**
```
❌ 3 unsupported file type(s): file1.exe, file2.zip, file3.psd
```

**Mixed Valid/Invalid:**
```
❌ 2 unsupported file type(s): file1.exe, file2.zip
✅ 3 valid file(s) selected
```

### Server-Side Errors

**API Response:**
```json
{
  "success": false,
  "error": "Unsupported file type: application/x-msdownload. Supported: images, videos, PDFs, documents, audio."
}
```

**Console Log:**
```
[Upload] Unsupported file type: application/x-msdownload, extension: exe
```

## Testing Checklist

Use this checklist to verify file type validation:

### Supported Files (Should Work)

- [ ] Upload `.jpg` image
- [ ] Upload `.png` image
- [ ] Upload `.gif` image
- [ ] Upload `.mp4` video
- [ ] Upload `.pdf` document
- [ ] Upload `.txt` text file
- [ ] Upload `.mp3` audio

**Expected:** All upload successfully with AI analysis

### Unsupported Files (Should Fail)

- [ ] Try to upload `.exe` file
- [ ] Try to upload `.zip` archive
- [ ] Try to upload `.psd` Photoshop file
- [ ] Try to upload `.xls` Excel file
- [ ] Try to upload `.html` HTML file
- [ ] Try to upload `.js` JavaScript file

**Expected:** Error toast, file not added to list

### Edge Cases

- [ ] Upload file with no extension
- [ ] Upload file with wrong extension (e.g., `.jpg` but actually `.exe`)
- [ ] Upload file with multiple extensions (e.g., `file.txt.exe`)
- [ ] Upload file with uppercase extension (e.g., `.JPG`)
- [ ] Drag multiple files (mix of supported and unsupported)

**Expected:** Proper validation and error messages

### Size Validation

- [ ] Upload file exactly 100MB
- [ ] Upload file over 100MB
- [ ] Upload file under 1MB

**Expected:** 
- 100MB: Should work
- Over 100MB: Error toast
- Under 1MB: Should work

## Common Issues

### Issue: File picker shows unsupported files

**Cause:** Browser doesn't respect `accept` attribute

**Solution:** 
- JavaScript validation will catch it
- User will see error toast
- File won't be uploaded

### Issue: Supported file rejected

**Cause:** 
- Incorrect MIME type
- Missing file extension
- Corrupted file

**Solution:**
- Check file is not corrupted
- Verify file extension matches content
- Check browser console for details

### Issue: Unsupported file uploaded

**Cause:** All 3 validation layers failed (unlikely)

**Solution:**
- Check server logs
- Verify validation code is deployed
- Report as bug

## Adding New File Types

To add support for a new file type:

### 1. Update Client Validation

**File:** `components/upload-dialog.tsx`

```typescript
const supportedTypes = [
  // Add new MIME type
  'application/new-type',
];

const supportedExtensions = [
  // Add new extension
  'newext',
];
```

### 2. Update Server Validation

**File:** `app/api/upload/route.ts`

```typescript
const supportedTypes = [
  // Add same MIME type
  'application/new-type',
];

const supportedExtensions = [
  // Add same extension
  'newext',
];
```

### 3. Update HTML Accept

**File:** `components/upload-dialog.tsx`

```html
<input accept="image/*,video/*,.pdf,.newext" />
```

### 4. Add AI Analysis Support

**File:** `lib/gemini.ts`

Add analysis function for new type:

```typescript
export async function analyzeNewTypeWithGemini(url: string) {
  // Implementation
}
```

### 5. Update Documentation

- Update README.md
- Update this file
- Update FEATURES.md

## Security Considerations

### Why Multiple Layers?

1. **Browser filter** - User experience
2. **JavaScript validation** - Immediate feedback
3. **Server validation** - Security

### Why Not Just Server Validation?

- Poor user experience
- Wastes bandwidth
- Slower feedback
- Still need client validation for UX

### Why Not Just Client Validation?

- Can be bypassed
- Not secure
- Malicious users can upload anything
- Server must validate for security

### Best Practice

Always validate on both client and server:
- **Client:** Fast feedback, good UX
- **Server:** Security, cannot be bypassed

## Troubleshooting

### File not uploading

1. Check file type is supported
2. Check file size under 100MB
3. Check browser console for errors
4. Try different file

### Error: "Unsupported file type"

1. Verify file extension
2. Check file is not corrupted
3. Try renaming file with correct extension
4. Check supported types list

### No error but file not added

1. Check browser console
2. Verify JavaScript is enabled
3. Try refreshing page
4. Check file size

---

**Last Updated:** December 2024  
**Supported Types:** Images, Videos, Documents, Audio  
**Max Size:** 100MB  
**Validation Layers:** 3 (Browser, Client JS, Server)
