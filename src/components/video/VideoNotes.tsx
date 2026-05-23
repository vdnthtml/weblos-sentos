'use client';

import { useState, useEffect } from 'react';
import { Save, Edit3, Check, X } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface VideoNotesProps {
  videoId: string;
  initialNotes?: string;
}

export function VideoNotes({ videoId, initialNotes = '' }: VideoNotesProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes]);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      const response = await apiClient.updateVideoNotes(videoId, notes);
      if (response.success) {
        setLastSaved(new Date().toLocaleTimeString());
        setIsEditing(false);
      }
    } catch (err) {
      setError('Failed to save notes');
      console.error('Error saving notes:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setNotes(initialNotes);
    setIsEditing(false);
    setError(null);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Edit3 className="w-5 h-5" />
          Notes
        </h3>
        {lastSaved && !isEditing && (
          <span className="text-xs text-neutral-500">
            Saved at {lastSaved}
          </span>
        )}
      </div>

      {/* Notes Textarea */}
      <div className="relative">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onFocus={() => setIsEditing(true)}
          placeholder="Add your notes here... (e.g., key insights, timestamps, ideas)"
          className="w-full min-h-[200px] max-h-[400px] p-4 bg-neutral-900 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
          style={{ fontFamily: 'monospace' }}
        />
        
        {/* Character count */}
        <div className="absolute bottom-2 right-2 text-xs text-neutral-600">
          {notes.length} characters
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-400 bg-red-900/20 border border-red-500/30 rounded px-3 py-2">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      {isEditing && (
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving || notes === initialNotes}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Save Notes
              </>
            )}
          </button>
          
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-700 text-white rounded-lg font-medium hover:bg-neutral-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
        </div>
      )}

      {/* Tips */}
      {!isEditing && notes.length === 0 && (
        <div className="text-sm text-neutral-500 bg-neutral-900/50 border border-neutral-800 rounded-lg p-3">
          <p className="font-medium mb-1">💡 Tips for effective notes:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Add timestamps for important moments</li>
            <li>Note key insights from the AI analysis</li>
            <li>Track action items or follow-ups</li>
            <li>Document your observations</li>
          </ul>
        </div>
      )}
    </div>
  );
}
