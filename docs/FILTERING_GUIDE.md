# Filtering Guide

The dashboard now includes powerful filtering capabilities to help you find files quickly.

## Filter Types

### 1. File Type Filter (Sidebar)

Located in the left sidebar, filter by media type:

- **All Files** - Show everything
- **Images** - JPG, PNG, GIF, WebP files
- **Videos** - MP4, MOV, WebM files
- **Documents** - PDF, TXT, MD files

Click any option to filter instantly.

### 2. Tag Filter

Tags are keywords extracted by AI from your files.

**How it works:**
- All unique tags from your files are displayed
- Each tag shows a count (number of files with that tag)
- Tags are sorted by popularity (most common first)
- Click a tag to filter files that have that tag
- Click again to remove the filter
- Select multiple tags to narrow results (files must have at least one selected tag)

**Example:**
If you select "nature" and "landscape", you'll see files tagged with either "nature" OR "landscape".

### 3. Topic Filter

Topics are broader categories identified by AI.

**How it works:**
- Similar to tags but represents main themes
- Click to filter by topic
- Combine with tags for precise filtering
- Shows count of files per topic

**Example:**
Select "photography" topic and "sunset" tag to find sunset photography.

## Using Filters

### Basic Filtering

1. **Single Filter:**
   - Click any tag or topic
   - Files are filtered immediately
   - Count updates to show filtered results

2. **Multiple Filters:**
   - Click multiple tags/topics
   - Files matching ANY selected filter are shown
   - Active filters appear at the top

3. **Clear Filters:**
   - Click the "X" on any active filter badge
   - Or click "Clear all" to remove all filters
   - Files list returns to full view

### Combining Filters

You can combine different filter types:

**File Type + Tags:**
- Select "Images" in sidebar
- Then select "portrait" tag
- Result: Only portrait images

**File Type + Topics:**
- Select "Videos" in sidebar
- Then select "tutorial" topic
- Result: Only tutorial videos

**Tags + Topics:**
- Select "nature" tag
- Select "photography" topic
- Result: Nature photography files

**All Three:**
- Select "Images" (file type)
- Select "landscape" (tag)
- Select "travel" (topic)
- Result: Travel landscape images

## Filter Display

### Show More/Less

- **Tags:** Shows top 10 by default, click "Show more" to see all
- **Topics:** Shows top 8 by default, click "Show more" to see all

### Active Filters

Active filters appear at the top with an "X" button:
- Click the "X" to remove that specific filter
- Or click "Clear all" to remove everything

### File Count

The file count shows:
- Current filtered count
- Total count in parentheses (when filtered)
- Example: "15 files (filtered from 50)"

## Search vs Filters

### Search
- Uses AI semantic search
- Understands meaning and context
- Searches descriptions and content
- Clears all filters when activated

### Filters
- Exact tag/topic matching
- Faster than search
- Can be combined
- Works with file type filter

**Tip:** Use filters for browsing, search for specific queries.

## Tips & Tricks

### Quick Filtering

1. **Find similar files:**
   - Open a file's details
   - Click any tag in the details
   - Dashboard filters to that tag

2. **Explore by topic:**
   - Click a topic to see all related files
   - Discover content you forgot about

3. **Narrow down large libraries:**
   - Start with file type (e.g., "Images")
   - Add a topic (e.g., "work")
   - Add specific tags (e.g., "presentation")

### Performance

- Filters work instantly (client-side)
- No API calls needed
- Works offline once files are loaded
- Handles thousands of files smoothly

### Best Practices

1. **Use file type first** - Reduces the pool quickly
2. **Add topics for categories** - Broader grouping
3. **Use tags for specifics** - Precise filtering
4. **Clear filters between searches** - Start fresh

## Filter Persistence

**Current Session:**
- Filters remain active while browsing
- Cleared when you search
- Reset when you refresh the page

**Future Enhancement:**
- Save filter presets
- Remember last used filters
- Create custom filter combinations

## Examples

### Example 1: Find Work Documents
```
1. Click "Documents" in sidebar
2. Click "work" topic
3. Click "report" tag
Result: Work reports
```

### Example 2: Browse Vacation Photos
```
1. Click "Images" in sidebar
2. Click "travel" topic
3. Click "beach" or "mountain" tags
Result: Vacation photos by location
```

### Example 3: Find Tutorial Videos
```
1. Click "Videos" in sidebar
2. Click "tutorial" or "education" topic
3. Click specific technology tags
Result: Tutorial videos for that technology
```

## Troubleshooting

### No filters showing
- Upload and analyze some files first
- Filters appear once files have tags/topics
- Check files have completed analysis (status: "ready")

### Filter not working
- Check if files actually have that tag/topic
- Try clearing all filters and starting over
- Refresh the page if filters seem stuck

### Too many filters
- Use "Show less" to collapse long lists
- Focus on most common tags (higher counts)
- Use search instead for very specific queries

## Technical Details

### How Filters Work

1. **Client-side filtering** - Fast, no server calls
2. **OR logic** - Files match ANY selected filter
3. **Real-time updates** - Instant feedback
4. **Count tracking** - Shows how many files per filter

### Filter Data Source

- Tags and topics come from AI analysis
- Generated by Gemini 2.5 Flash
- Extracted during file upload
- Stored in database
- Loaded with files

### Performance

- Filters 1000+ files instantly
- No pagination needed
- Efficient React state management
- Memoized calculations

## Future Enhancements

Planned improvements:

- [ ] AND logic option (files must have ALL selected filters)
- [ ] Date range filtering
- [ ] File size filtering
- [ ] Custom tag creation
- [ ] Saved filter presets
- [ ] Filter by AI confidence
- [ ] Exclude filters (NOT logic)
- [ ] Smart suggestions based on usage

## Keyboard Shortcuts (Coming Soon)

- `Ctrl+F` - Focus search
- `Ctrl+K` - Quick filter menu
- `Esc` - Clear all filters
- `1-4` - Quick file type switch

## API Integration

Filters work with existing APIs:

- `/api/files` - Fetches files with tags/topics
- `/api/search` - Clears filters when searching
- No new API endpoints needed
- All filtering happens client-side

## Accessibility

- Keyboard navigable
- Screen reader friendly
- Clear visual feedback
- High contrast badges
- Focus indicators

---

**Need help?** Check the main README.md or open an issue.
