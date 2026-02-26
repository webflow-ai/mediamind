'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Image, Video, FileText, Music, Sparkles, Loader2 } from 'lucide-react';
import { FileMetadata } from '@/types';

interface LibrarySummaryProps {
  files: FileMetadata[];
  userId: string;
}

export function LibrarySummary({ files, userId }: LibrarySummaryProps) {
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Calculate file type statistics
  const stats = {
    image: files.filter(f => f.file_type === 'image').length,
    video: files.filter(f => f.file_type === 'video').length,
    document: files.filter(f => f.file_type === 'document').length,
    audio: files.filter(f => f.file_type === 'audio').length,
    total: files.length,
  };

  // Generate AI summary when files change
  useEffect(() => {
    if (files.length > 0 && !aiSummary) {
      generateAISummary();
    }
  }, [files.length]);

  const generateAISummary = async () => {
    if (files.length === 0) return;

    setLoadingSummary(true);
    try {
      const response = await fetch('/api/library-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId,
          fileCount: files.length,
          files: files.slice(0, 10).map(f => ({
            type: f.file_type,
            description: f.description,
            tags: f.tags?.slice(0, 3),
          }))
        }),
      });

      const data = await response.json();
      if (response.ok && data.summary) {
        setAiSummary(data.summary);
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setLoadingSummary(false);
    }
  };

  if (files.length === 0) return null;

  return (
    <div className="mb-8 space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total */}
        <Card className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Files</p>
            </div>
          </div>
        </Card>

        {/* Images */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Image className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.image}</p>
              <p className="text-xs text-muted-foreground">Images</p>
            </div>
          </div>
        </Card>

        {/* Videos */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Video className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.video}</p>
              <p className="text-xs text-muted-foreground">Videos</p>
            </div>
          </div>
        </Card>

        {/* Documents */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <FileText className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.document}</p>
              <p className="text-xs text-muted-foreground">Documents</p>
            </div>
          </div>
        </Card>

        {/* Audio */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Music className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.audio}</p>
              <p className="text-xs text-muted-foreground">Audio</p>
            </div>
          </div>
        </Card>
      </div>

      {/* AI Summary */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-primary/10 flex-shrink-0">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
              AI Library Summary
              {loadingSummary && <Loader2 className="w-4 h-4 animate-spin" />}
            </h3>
            {loadingSummary ? (
              <div className="space-y-2">
                <div className="h-4 bg-secondary rounded animate-pulse w-full" />
                <div className="h-4 bg-secondary rounded animate-pulse w-3/4" />
              </div>
            ) : aiSummary ? (
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "{aiSummary}"
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Generating a witty summary of your library...
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
