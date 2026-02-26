'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Download, 
  ExternalLink, 
  Calendar, 
  FileIcon, 
  HardDrive, 
  Tag, 
  Edit2, 
  Check,
  Sparkles,
  Image as ImageIcon,
  Video,
  FileText,
  Music,
  Trash2
} from 'lucide-react';
import { FileMetadata } from '@/types';
import { toast } from 'sonner';

interface FileDetailsModalProps {
  file: FileMetadata | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: (fileId: string, updates: Partial<FileMetadata>) => void;
  onDelete?: (fileId: string) => void;
}

export function FileDetailsModal({ file, open, onOpenChange, onUpdate, onDelete }: FileDetailsModalProps) {
  const [editing, setEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState('');
  const [editedTags, setEditedTags] = useState('');
  const [saving, setSaving] = useState(false);

  if (!file) return null;

  const handleEdit = () => {
    setEditedDescription(file.description || '');
    setEditedTags((file.tags || []).join(', '));
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/files/${file.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: editedDescription,
          tags: editedTags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      });

      if (response.ok) {
        toast.success('File updated successfully');
        onUpdate?.(file.id, {
          description: editedDescription,
          tags: editedTags.split(',').map(t => t.trim()).filter(Boolean),
        });
        setEditing(false);
      } else {
        toast.error('Failed to update file');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update file');
    } finally {
      setSaving(false);
    }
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

  const handleOpenInNewTab = () => {
    window.open(file.file_url, '_blank');
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      try {
        onDelete?.(file.id);
        onOpenChange(false); // Close modal after delete
        toast.success('File deleted successfully');
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete file');
      }
    }
    toast.success('Opening file...');
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    const mb = bytes / (1024 * 1024);
    return mb < 1 ? `${(bytes / 1024).toFixed(2)} KB` : `${mb.toFixed(2)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFileIcon = () => {
    switch (file.file_type) {
      case 'image': return <ImageIcon className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'document': return <FileText className="w-5 h-5" />;
      case 'audio': return <Music className="w-5 h-5" />;
      default: return <FileIcon className="w-5 h-5" />;
    }
  };

  const getStatusColor = () => {
    switch (file.processing_status) {
      case 'ready': return 'bg-green-500/10 text-green-500';
      case 'analyzing': return 'bg-yellow-500/10 text-yellow-500';
      case 'failed': return 'bg-red-500/10 text-red-500';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getFileIcon()}
            {file.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 pr-2">
          {/* Preview Section */}
          <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary/50 border">
            {file.file_type === 'image' ? (
              <img
                src={file.file_url}
                alt={file.name}
                className="w-full h-full object-contain"
              />
            ) : file.file_type === 'video' ? (
              <video
                src={file.file_url}
                controls
                className="w-full h-full object-contain"
              />
            ) : file.file_type === 'audio' ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                <div className="text-center space-y-4">
                  <Music className="w-20 h-20 mx-auto text-purple-500" />
                  <audio
                    src={file.file_url}
                    controls
                    className="w-full max-w-md"
                  />
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  {getFileIcon()}
                  <p className="text-sm text-muted-foreground mt-2">
                    Preview not available
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>Uploaded</span>
              </div>
              <p className="text-sm font-medium">{formatDate(file.created_at)}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileIcon className="w-4 h-4" />
                <span>Type</span>
              </div>
              <p className="text-sm font-medium capitalize">{file.file_type}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <HardDrive className="w-4 h-4" />
                <span>Size</span>
              </div>
              <p className="text-sm font-medium">{formatFileSize(file.size || 0)}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="w-4 h-4" />
                <span>Status</span>
              </div>
              <Badge className={getStatusColor()}>
                {file.processing_status}
              </Badge>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Description
              </h3>
              {!editing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEdit}
                  className="h-8"
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>
            {editing ? (
              <Textarea
                value={editedDescription}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditedDescription(e.target.value)}
                placeholder="Enter description..."
                className="min-h-[80px]"
              />
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {file.description || 'No description available'}
              </p>
            )}
          </div>

          {/* Tags Section */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </h3>
            {editing ? (
              <Input
                value={editedTags}
                onChange={(e) => setEditedTags(e.target.value)}
                placeholder="tag1, tag2, tag3..."
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {file.tags && file.tags.length > 0 ? (
                  file.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      #{tag}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No tags</p>
                )}
              </div>
            )}
          </div>

          {/* Topics Section */}
          {file.topics && file.topics.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Topics</h3>
              <div className="flex flex-wrap gap-2">
                {file.topics.map((topic) => (
                  <Badge key={topic} variant="outline">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          )}


        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          {editing ? (
            <div className="flex gap-2 ml-auto">
              <Button
                variant="outline"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleDelete}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleOpenInNewTab}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open
                </Button>
                <Button onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
