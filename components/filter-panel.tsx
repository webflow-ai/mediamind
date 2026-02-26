'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import { FileMetadata } from '@/types';

interface FilterPanelProps {
  files: FileMetadata[];
  selectedTags: string[];
  selectedTopics: string[];
  onTagsChange: (tags: string[]) => void;
  onTopicsChange: (topics: string[]) => void;
}

export function FilterPanel({
  files,
  selectedTags,
  selectedTopics,
  onTagsChange,
  onTopicsChange,
}: FilterPanelProps) {
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllTopics, setShowAllTopics] = useState(false);

  // Extract all unique tags and topics with counts
  const { tagCounts, topicCounts } = useMemo(() => {
    const tagMap = new Map<string, number>();
    const topicMap = new Map<string, number>();

    files.forEach((file) => {
      file.tags?.forEach((tag) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
      file.topics?.forEach((topic) => {
        topicMap.set(topic, (topicMap.get(topic) || 0) + 1);
      });
    });

    // Sort by count (descending)
    const sortedTags = Array.from(tagMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag, count]) => ({ tag, count }));

    const sortedTopics = Array.from(topicMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([topic, count]) => ({ topic, count }));

    return {
      tagCounts: sortedTags,
      topicCounts: sortedTopics,
    };
  }, [files]);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((t) => t !== tag));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      onTopicsChange(selectedTopics.filter((t) => t !== topic));
    } else {
      onTopicsChange([...selectedTopics, topic]);
    }
  };

  const clearAllFilters = () => {
    onTagsChange([]);
    onTopicsChange([]);
  };

  const hasActiveFilters = selectedTags.length > 0 || selectedTopics.length > 0;

  const displayedTags = showAllTags ? tagCounts : tagCounts.slice(0, 10);
  const displayedTopics = showAllTopics ? topicCounts : topicCounts.slice(0, 8);

  if (tagCounts.length === 0 && topicCounts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6 p-6 bg-secondary/20 rounded-xl border border-border/50">
      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap pb-4 border-b border-border">
          <span className="text-sm font-medium text-muted-foreground">Active filters:</span>
          {selectedTags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors"
              onClick={() => toggleTag(tag)}
            >
              {tag}
              <X className="w-3 h-3" />
            </Badge>
          ))}
          {selectedTopics.map((topic) => (
            <Badge
              key={topic}
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors"
              onClick={() => toggleTopic(topic)}
            >
              {topic}
              <X className="w-3 h-3" />
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-6 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Tags Section */}
      {tagCounts.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3 text-foreground">Filter by Tags</h3>
          <div className="flex flex-wrap gap-2">
            {displayedTags.map(({ tag, count }) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-primary/90 transition-colors"
                onClick={() => toggleTag(tag)}
              >
                {tag} <span className="ml-1 text-xs opacity-70">({count})</span>
              </Badge>
            ))}
            {tagCounts.length > 10 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAllTags(!showAllTags)}
                className="h-6 text-xs"
              >
                {showAllTags ? (
                  <>
                    <ChevronUp className="w-3 h-3 mr-1" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3 mr-1" />
                    Show {tagCounts.length - 10} more
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Topics Section */}
      {topicCounts.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3 text-foreground">Filter by Topics</h3>
          <div className="flex flex-wrap gap-2">
            {displayedTopics.map(({ topic, count }) => (
              <Badge
                key={topic}
                variant={selectedTopics.includes(topic) ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-primary/90 transition-colors"
                onClick={() => toggleTopic(topic)}
              >
                {topic} <span className="ml-1 text-xs opacity-70">({count})</span>
              </Badge>
            ))}
            {topicCounts.length > 8 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAllTopics(!showAllTopics)}
                className="h-6 text-xs"
              >
                {showAllTopics ? (
                  <>
                    <ChevronUp className="w-3 h-3 mr-1" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3 mr-1" />
                    Show {topicCounts.length - 8} more
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
