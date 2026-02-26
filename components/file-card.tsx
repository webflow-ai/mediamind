'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileIcon, ImageIcon, Video, FileText, Music, MoreHorizontal, Download, Trash2, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { FileMetadata } from '@/types';
import { toast } from 'sonner';

interface FileCardProps {
  file: FileMetadata;
  onDelete?: (id: string) => void;
  onClick?: (file: FileMetadata) => void;
}

export function FileCard({ file, onDelete, onClick }: FileCardProps) {
  const [imageError, setImageError] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const getFileIcon = () => {
    switch (file.file_type) {
      case 'image':
        return <ImageIcon className="w-12 h-12" />;
      case 'video':
        return <Video className="w-12 h-12" />;
      case 'audio':
        return <Music className="w-12 h-12" />;
      case 'document':
        return <FileText className="w-12 h-12" />;
      default:
        return <FileIcon className="w-12 h-12" />;
    }
  };

  const handleOpenInNewTab = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
    window.open(file.file_url, '_blank');
    toast.success('Opening file...');
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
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

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
    if (confirm('Are you sure you want to delete this file?')) {
      onDelete?.(file.id);
    }
  };

  const handleRetry = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setRetrying(true);
    
    try {
      const response = await fetch('/api/retry-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: file.id }),
      });

      if (response.ok) {
        toast.success('Analysis restarted! Refreshing...');
        setTimeout(() => window.location.reload(), 2000);
      } else {
        const data = await response.json();
        toast.error(data.error || 'Retry failed');
      }
    } catch (error) {
      toast.error('Failed to retry analysis');
    } finally {
      setRetrying(false);
    }
  };

  const isProcessing = file.processing_status === 'analyzing' || file.processing_status === 'uploading';
  const isFailed = file.processing_status === 'failed';

  return (
    <Card className="group overflow-hidden border-0 bg-transparent shadow-none hover:shadow-none">
      <div 
        className="relative aspect-[4/3] rounded-2xl bg-gradient-to-br from-secondary/30 to-secondary/50 border border-border/50 overflow-hidden transition-all duration-500 group-hover:shadow-[0_8px_30px_-5px_rgba(0,0,0,0.15)] group-hover:border-primary/30 group-hover:scale-[1.02] cursor-pointer backdrop-blur-sm"
        onClick={() => onClick?.(file)}
      >
        {/* Preview */}
        {file.file_type === 'image' && !imageError ? (
          <img
            src={file.file_url}
            alt={file.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : file.file_type === 'video' ? (
          <div className="relative w-full h-full bg-black">
            <video
              src={file.file_url}
              className="w-full h-full object-cover"
              preload="metadata"
              muted
              playsInline
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
                <Video className="w-8 h-8 text-black" />
              </div>
            </div>
          </div>
        ) : file.file_type === 'audio' ? (
          <div className="relative w-full h-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex flex-col items-center justify-center p-6">
            <Music className="w-16 h-16 text-purple-500 mb-4" />
            <audio
              src={file.file_url}
              controls
              className="w-full max-w-[200px]"
              preload="metadata"
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30 group-hover:text-primary/50 transition-colors">
            {getFileIcon()}
          </div>
        )}

        {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center text-white">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-sm font-medium">Analyzing...</p>
            </div>
          </div>
        )}

        {/* Failed Overlay */}
        {isFailed && (
          <div className="absolute inset-0 bg-red-500/10 backdrop-blur-sm flex items-center justify-center">
            <Button
              onClick={handleRetry}
              disabled={retrying}
              variant="secondary"
              size="sm"
              className="bg-white/90 hover:bg-white"
            >
              {retrying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Retrying...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry Analysis
                </>
              )}
            </Button>
          </div>
        )}

        {/* Type Badge */}
        <Badge variant="secondary" className="absolute top-3 left-3 bg-black/70 hover:bg-black/80 text-white border-0 backdrop-blur-xl shadow-lg font-medium px-3 py-1 rounded-lg">
          {file.file_type}
        </Badge>

        {/* Actions Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-5">
          <div className="flex justify-between items-center text-white">
            <div className="flex-1 min-w-0 mr-2">
              <p className="font-semibold text-sm truncate drop-shadow-lg">{file.name}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:text-white hover:bg-white/20 rounded-xl backdrop-blur-sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleOpenInNewTab}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="pt-4 px-1">
        {file.description && (
          <p className="text-xs text-muted-foreground/80 mb-3 line-clamp-2 leading-relaxed">{file.description}</p>
        )}
        <div className="flex gap-1.5 flex-wrap mb-3">
          {(showAllTags ? file.tags : file.tags?.slice(0, 3))?.map((tag) => (
            <span key={tag} className="text-[10px] font-medium text-muted-foreground bg-secondary/60 px-2 py-1 rounded-md hover:bg-secondary transition-colors">
              #{tag}
            </span>
          ))}
          {file.tags && file.tags.length > 3 && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="text-[10px] font-medium text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/15 px-2 py-1 rounded-md transition-colors"
            >
              {showAllTags ? 'Show less' : `+${file.tags.length - 3} more`}
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground/60 font-medium">
          {new Date(file.created_at).toLocaleDateString()}
        </p>
      </div>
    </Card>
  );
}
