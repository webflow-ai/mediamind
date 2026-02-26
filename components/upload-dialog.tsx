'use client';

import { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, X, FileIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileMetadata } from '@/types';

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onUploadComplete?: () => void;
  onUploadStart?: (count: number) => void;
}

export function UploadDialog({ open, onOpenChange, userId, onUploadComplete, onUploadStart }: UploadDialogProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
    status: 'uploading' | 'analyzing' | 'done';
  } | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      
      // Check for unsupported file types
      const unsupportedFiles = droppedFiles.filter(f => !isFileTypeSupported(f));
      if (unsupportedFiles.length > 0) {
        toast.error(
          `${unsupportedFiles.length} unsupported file type(s): ${unsupportedFiles.map(f => f.name).join(', ')}`
        );
      }

      // Check for files over 100MB
      const oversizedFiles = droppedFiles.filter(f => f.size > 100 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        toast.error(
          `${oversizedFiles.length} file(s) exceed 100MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`
        );
      }

      // Filter out unsupported and oversized files
      const validFiles = droppedFiles.filter(
        f => isFileTypeSupported(f) && f.size <= 100 * 1024 * 1024
      );

      setFiles(validFiles);

      // Show success message if some files were valid
      if (validFiles.length > 0 && (unsupportedFiles.length > 0 || oversizedFiles.length > 0)) {
        toast.success(`${validFiles.length} valid file(s) selected`);
      }
    }
  }, []);

  const isFileTypeSupported = (file: File): boolean => {
    const supportedTypes = [
      // Images
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
      // Videos
      'video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo',
      // Documents
      'application/pdf', 'text/plain', 'text/markdown',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // Audio
      'audio/mpeg', 'audio/wav', 'audio/mp3'
    ];

    // Check MIME type
    if (supportedTypes.includes(file.type)) {
      return true;
    }

    // Check file extension as fallback
    const extension = file.name.split('.').pop()?.toLowerCase();
    const supportedExtensions = [
      'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg',
      'mp4', 'mov', 'webm', 'avi',
      'pdf', 'txt', 'md', 'doc', 'docx',
      'mp3', 'wav'
    ];

    return extension ? supportedExtensions.includes(extension) : false;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      
      // Check for unsupported file types
      const unsupportedFiles = selectedFiles.filter(f => !isFileTypeSupported(f));
      if (unsupportedFiles.length > 0) {
        toast.error(
          `${unsupportedFiles.length} unsupported file type(s): ${unsupportedFiles.map(f => f.name).join(', ')}`
        );
      }

      // Check for files over 100MB
      const oversizedFiles = selectedFiles.filter(f => f.size > 100 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        toast.error(
          `${oversizedFiles.length} file(s) exceed 100MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`
        );
      }

      // Filter out unsupported and oversized files
      const validFiles = selectedFiles.filter(
        f => isFileTypeSupported(f) && f.size <= 100 * 1024 * 1024
      );

      setFiles(validFiles);

      // Show success message if some files were valid
      if (validFiles.length > 0 && (unsupportedFiles.length > 0 || oversizedFiles.length > 0)) {
        toast.success(`${validFiles.length} valid file(s) selected`);
      }
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    const fileCount = files.length;

    // Notify parent about upload start
    onUploadStart?.(fileCount);

    // Close modal immediately and show skeleton loading
    onOpenChange(false);

    try {
      let successCount = 0;
      let failCount = 0;
      const failedFiles: { name: string; error: string }[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Show uploading toast
        const uploadToastId = toast.loading(`📤 Uploading ${file.name}...`);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('userId', userId);

        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
            const errorMsg = data.error || `Upload failed (${response.status})`;
            failCount++;
            failedFiles.push({ name: file.name, error: errorMsg });
            
            // Log detailed error
            console.error(`[Upload Failed] ${file.name}:`, {
              status: response.status,
              error: data.error,
              response: data
            });
            
            toast.error(`❌ ${file.name} - ${errorMsg}`, { id: uploadToastId });
            continue;
          }

          // Update to analyzing
          toast.loading(`🤖 Analyzing ${file.name}...`, { id: uploadToastId });

          // Poll for analysis completion
          const fileId = data.file.id;
          const analysisSuccess = await pollAnalysisStatus(fileId, file.name, uploadToastId);

          if (analysisSuccess) {
            successCount++;
            toast.success(`✅ ${file.name} ready!`, { id: uploadToastId });
          } else {
            failCount++;
            failedFiles.push({ name: file.name, error: 'Analysis timeout or failed' });
          }

        } catch (error) {
          failCount++;
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          failedFiles.push({ name: file.name, error: errorMsg });
          
          console.error(`[Upload Exception] ${file.name}:`, error);
          toast.error(`❌ ${file.name} - ${errorMsg}`, { id: uploadToastId });
        }
      }

      // Final summary
      if (successCount > 0 && failCount === 0) {
        toast.success(`🎉 All ${successCount} file(s) uploaded and analyzed!`);
      } else if (successCount > 0 && failCount > 0) {
        toast.warning(`⚠️ ${successCount} succeeded, ${failCount} failed`);
      } else if (failCount > 0) {
        toast.error(`❌ All ${failCount} file(s) failed to upload`);
      }

      // Log failed files for debugging
      if (failedFiles.length > 0) {
        console.error('[Upload Summary] Failed files:', failedFiles);
      }

      // Refresh file list and clear uploading count
      onUploadComplete?.();
      onUploadStart?.(0); // Reset uploading count

    } catch (error) {
      console.error('[Upload] Unexpected error:', error);
      toast.error('Upload process failed');
      onUploadStart?.(0); // Reset uploading count on error
    } finally {
      setFiles([]);
      setUploadProgress(null);
      setUploading(false);
    }
  };

  // Poll for analysis completion with timeout
  const pollAnalysisStatus = async (
    fileId: string, 
    fileName: string, 
    toastId: string | number,
    maxAttempts = 24 // 2 minutes (24 * 5 seconds)
  ): Promise<boolean> => {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds

      try {
        const response = await fetch(`/api/files?userId=${userId}`);
        const data = await response.json();
        
        if (response.ok) {
          const file = data.files.find((f: FileMetadata) => f.id === fileId);
          
          if (file) {
            if (file.processing_status === 'ready') {
              console.log(`[Analysis Complete] ${fileName} - Ready`);
              return true;
            } else if (file.processing_status === 'failed') {
              console.error(`[Analysis Failed] ${fileName} - Status: failed`);
              toast.error(`❌ ${fileName} - Analysis failed`, { id: toastId });
              return false;
            }
            // Still analyzing, continue polling
            console.log(`[Analysis] ${fileName} - Still analyzing (attempt ${attempt + 1}/${maxAttempts})`);
          }
        }
      } catch (error) {
        console.error(`[Poll Error] ${fileName}:`, error);
      }
    }

    // Timeout
    console.error(`[Analysis Timeout] ${fileName} - Exceeded ${maxAttempts * 5} seconds`);
    toast.error(`⏱️ ${fileName} - Analysis timeout`, { id: toastId });
    return false;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
          <DialogDescription>
            Upload images, videos, or documents. AI will automatically analyze and tag them.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? 'border-primary bg-primary/5' : 'border-border'
            }`}
          >
            <input
              type="file"
              multiple
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept="image/*,video/*,.pdf,.doc,.docx,.txt"
            />
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm font-medium mb-1">Drop files here or click to browse</p>
            <p className="text-xs text-muted-foreground">
              Supports images, videos, PDFs, and documents (max 100MB per file)
            </p>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border"
                >
                  <FileIcon className="w-8 h-8 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(index)}
                    disabled={uploading}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Progress Indicator */}
          {uploadProgress && (
            <div className="space-y-2 p-4 rounded-lg bg-secondary/30 border">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">
                  {uploadProgress.status === 'uploading' && '📤 Uploading...'}
                  {uploadProgress.status === 'analyzing' && '🤖 Analyzing...'}
                  {uploadProgress.status === 'done' && '✓ Done!'}
                </span>
                <span className="text-muted-foreground">
                  {uploadProgress.current} / {uploadProgress.total}
                </span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{
                    width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={files.length === 0 || uploading}>
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {uploadProgress?.status === 'uploading' && 'Uploading...'}
                  {uploadProgress?.status === 'analyzing' && 'Analyzing...'}
                  {uploadProgress?.status === 'done' && 'Done!'}
                </>
              ) : (
                `Upload ${files.length} file${files.length !== 1 ? 's' : ''}`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
