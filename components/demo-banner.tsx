'use client';

import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

export function DemoBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="bg-blue-600 text-white px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        <AlertCircle className="w-4 h-4" />
        <span>
          <strong>Demo Mode:</strong> Configure your Supabase and OpenAI keys in .env.local to enable full functionality
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-white hover:bg-white/20"
        onClick={() => setVisible(false)}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}
