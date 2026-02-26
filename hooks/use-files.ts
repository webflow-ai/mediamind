'use client';

import { useState, useEffect } from 'react';
import { FileMetadata } from '@/types';
import { toast } from 'sonner';

export function useFiles(userId: string | null, filterType: string = 'all') {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchFiles();
    }
  }, [userId, filterType]);

  const fetchFiles = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const params = new URLSearchParams({ userId });
      if (filterType !== 'all') {
        params.append('type', filterType);
      }

      const response = await fetch(`/api/files?${params}`);
      const data = await response.json();

      if (response.ok) {
        setFiles(data.files);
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

  const deleteFile = async (fileId: string) => {
    if (!userId) return;

    try {
      const response = await fetch(`/api/files?id=${fileId}&userId=${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setFiles(files.filter((f) => f.id !== fileId));
        toast.success('File deleted');
        return true;
      } else {
        toast.error('Failed to delete file');
        return false;
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete file');
      return false;
    }
  };

  const searchFiles = async (query: string) => {
    if (!userId || !query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, userId }),
      });

      const data = await response.json();

      if (response.ok) {
        setFiles(data.results);
        toast.success(`Found ${data.results.length} results`);
      } else {
        toast.error('Search failed');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return {
    files,
    loading,
    fetchFiles,
    deleteFile,
    searchFiles,
  };
}
