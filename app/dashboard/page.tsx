'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plus, Filter, Image as ImageIcon, FileText, Video, LayoutGrid, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { FileCard } from '@/components/file-card';
import { UploadDialog } from '@/components/upload-dialog';
import { LibrarySummary } from '@/components/library-summary';
import { FileDetailsModal } from '@/components/file-details-modal';
import { FilterPanel } from '@/components/filter-panel';
import { getCurrentUser, signOut } from '@/lib/auth';
import { FileMetadata } from '@/types';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [allFiles, setAllFiles] = useState<FileMetadata[]>([]); // Store all files for filtering
  const [uploadingCount, setUploadingCount] = useState(0); // Track number of files being uploaded

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchFiles();
    }
  }, [user, filterType]);

  // Auto-refresh for files that are still analyzing
  useEffect(() => {
    if (!user || files.length === 0) return;

    const analyzingFiles = files.filter(f => f.processing_status === 'analyzing');
    
    if (analyzingFiles.length > 0) {
      console.log(`[Dashboard] ${analyzingFiles.length} files still analyzing, will refresh in 5 seconds...`);
      
      const timer = setTimeout(() => {
        console.log('[Dashboard] Refreshing to check analysis status...');
        fetchFiles();
      }, 5000); // Refresh every 5 seconds

      return () => clearTimeout(timer);
    }
  }, [files, user]);

  // Reapply filters when tags or topics change
  useEffect(() => {
    if (allFiles.length > 0) {
      applyFilters(allFiles);
    }
  }, [selectedTags, selectedTopics]);

  const checkAuth = async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      router.push('/login');
    } else {
      setUser(currentUser);
    }
  };

  const fetchFiles = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({ userId: user.id });
      if (filterType !== 'all') {
        params.append('type', filterType);
      }

      const response = await fetch(`/api/files?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setAllFiles(data.files); // Store all files
        applyFilters(data.files); // Apply tag/topic filters
      } else {
        toast.error('Failed to load files');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  // Apply tag and topic filters to files
  const applyFilters = (filesToFilter: FileMetadata[]) => {
    let filtered = filesToFilter;

    // Filter by tags
    if (selectedTags.length > 0) {
      filtered = filtered.filter((file) =>
        selectedTags.some((tag) => file.tags?.includes(tag))
      );
    }

    // Filter by topics
    if (selectedTopics.length > 0) {
      filtered = filtered.filter((file) =>
        selectedTopics.some((topic) => file.topics?.includes(topic))
      );
    }

    setFiles(filtered);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !user) return;

    setSearching(true);
    // Clear filters when searching
    setSelectedTags([]);
    setSelectedTopics([]);
    
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, userId: user.id }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setAllFiles(data.results);
        setFiles(data.results);
        toast.success(`Found ${data.results.length} results`);
      } else {
        toast.error('Search failed');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedTags([]);
    setSelectedTopics([]);
    fetchFiles();
  };

  const handleDelete = async (fileId: string) => {
    if (!user) return;

    try {
      const response = await fetch(`/api/files?id=${fileId}&userId=${user.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setFiles(files.filter((f) => f.id !== fileId));
        toast.success('File deleted');
      } else {
        toast.error('Failed to delete file');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete file');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border/50 bg-gradient-to-b from-card to-card/50 backdrop-blur-xl hidden lg:flex flex-col">
        <div className="p-6 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">
              MediaMind
            </h2>
          </div>
        </div>

        <div className="px-4 py-6">
          <h3 className="mb-3 px-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Library
          </h3>
          <div className="space-y-1.5">
            <Button
              variant={filterType === 'all' ? 'secondary' : 'ghost'}
              className={`w-full justify-start gap-3 h-11 rounded-xl font-medium transition-all ${
                filterType === 'all' ? 'bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-500/20 shadow-sm' : 'hover:bg-secondary/50'
              }`}
              onClick={() => setFilterType('all')}
            >
              <LayoutGrid className="w-4 h-4" />
              All Files
            </Button>
            <Button
              variant={filterType === 'image' ? 'secondary' : 'ghost'}
              className={`w-full justify-start gap-3 h-11 rounded-xl font-medium transition-all ${
                filterType === 'image' ? 'bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-500/20 shadow-sm' : 'hover:bg-secondary/50'
              }`}
              onClick={() => setFilterType('image')}
            >
              <ImageIcon className="w-4 h-4" />
              Images
            </Button>
            <Button
              variant={filterType === 'video' ? 'secondary' : 'ghost'}
              className={`w-full justify-start gap-3 h-11 rounded-xl font-medium transition-all ${
                filterType === 'video' ? 'bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-500/20 shadow-sm' : 'hover:bg-secondary/50'
              }`}
              onClick={() => setFilterType('video')}
            >
              <Video className="w-4 h-4" />
              Videos
            </Button>
            <Button
              variant={filterType === 'document' ? 'secondary' : 'ghost'}
              className={`w-full justify-start gap-3 h-11 rounded-xl font-medium transition-all ${
                filterType === 'document' ? 'bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-500/20 shadow-sm' : 'hover:bg-secondary/50'
              }`}
              onClick={() => setFilterType('document')}
            >
              <FileText className="w-4 h-4" />
              Documents
            </Button>
          </div>
        </div>

        <div className="mt-auto p-4 border-t border-border/50">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full hover:bg-secondary/50 p-3 rounded-xl transition-all hover:shadow-sm">
                <Avatar className="h-10 w-10 border-2 border-border shadow-sm">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-500 text-white font-semibold">
                    {user.email?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-semibold truncate">{user.email}</p>
                  <p className="text-xs text-muted-foreground truncate">Manage account</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-20 border-b border-border/50 flex items-center justify-between px-8 bg-background/60 backdrop-blur-xl z-10 sticky top-0">
          <form onSubmit={handleSearch} className="flex items-center gap-4 flex-1 max-w-2xl">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search files by semantic meaning..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 w-full bg-secondary/30 rounded-2xl border-transparent focus-visible:bg-background focus-visible:border-primary/20 focus-visible:ring-4 focus-visible:ring-primary/10 transition-all font-normal text-base shadow-sm"
              />
            </div>
            {searchQuery && (
              <Button type="button" variant="ghost" size="sm" onClick={handleClearSearch} className="rounded-xl">
                Clear
              </Button>
            )}
          </form>

          <div className="flex items-center gap-3 ml-4">
            <Button
              onClick={() => setUploadOpen(true)}
              className="h-12 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:scale-105 font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Upload File
            </Button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 scroll-smooth bg-gradient-to-br from-background via-background to-secondary/5">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-1">
                {searchQuery ? 'Search Results' : filterType === 'all' ? 'All Files' : `${filterType.charAt(0).toUpperCase() + filterType.slice(1)}s`}
              </h1>
              <p className="text-sm text-muted-foreground">
                {files.length} file{files.length !== 1 ? 's' : ''}
                {(selectedTags.length > 0 || selectedTopics.length > 0) && allFiles.length !== files.length && (
                  <span className="ml-1">
                    (filtered from {allFiles.length})
                  </span>
                )}
              </p>
            </div>
          </div>

          {loading || searching ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/3] rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No files yet</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                {searchQuery
                  ? 'No files match your search. Try different keywords.'
                  : 'Upload your first file to get started with AI-powered organization.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setUploadOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Upload File
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Library Summary */}
              {!searchQuery && user && <LibrarySummary files={allFiles} userId={user.id} />}
              
              {/* Filter Panel */}
              {allFiles.length > 0 && (
                <div className="mb-8">
                  <FilterPanel
                    files={allFiles}
                    selectedTags={selectedTags}
                    selectedTopics={selectedTopics}
                    onTagsChange={setSelectedTags}
                    onTopicsChange={setSelectedTopics}
                  />
                </div>
              )}
              
              {/* Files Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {/* Skeleton cards for uploading files */}
                {uploadingCount > 0 && Array.from({ length: uploadingCount }).map((_, i) => (
                  <div key={`uploading-${i}`} className="space-y-3">
                    <div className="relative aspect-[4/3] rounded-xl bg-secondary/50 border overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                        <div className="text-center text-white">
                          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                          <p className="text-sm font-medium">Uploading...</p>
                        </div>
                      </div>
                    </div>
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
                
                {/* Actual file cards */}
                {files.map((file) => (
                  <FileCard 
                    key={file.id} 
                    file={file} 
                    onDelete={handleDelete}
                    onClick={(file) => {
                      setSelectedFile(file);
                      setDetailsOpen(true);
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        userId={user.id}
        onUploadComplete={fetchFiles}
        onUploadStart={(count) => setUploadingCount(count)}
      />

      <FileDetailsModal
        file={selectedFile}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onUpdate={(fileId, updates) => {
          // Update the file in the local state
          setFiles(files.map(f => 
            f.id === fileId ? { ...f, ...updates } : f
          ));
        }}
        onDelete={handleDelete}
      />
    </div>
  );
}
