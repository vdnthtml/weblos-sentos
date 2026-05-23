'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { SocialConnection } from '@/app/onboarding/page';

interface AnalyzingStepProps {
  connections: SocialConnection[];
  progress: number;
}

interface AnalysisTask {
  id: string;
  label: string;
  completed: boolean;
}

export function AnalyzingStep({ connections, progress }: AnalyzingStepProps) {
  const [tasks, setTasks] = useState<AnalysisTask[]>([]);

  useEffect(() => {
    // Build task list based on connected platforms
    const baseTasks: AnalysisTask[] = [];

    connections.forEach(conn => {
      if (conn.platform === 'twitter') {
        baseTasks.push(
          { id: 'fetch-twitter', label: 'Fetched Twitter posts', completed: false },
          { id: 'analyze-twitter-writing', label: 'Analyzed writing patterns', completed: false }
        );
      }
      if (conn.platform === 'linkedin') {
        baseTasks.push(
          { id: 'fetch-linkedin', label: 'Fetched LinkedIn profile & posts', completed: false },
          { id: 'analyze-linkedin-themes', label: 'Identified content themes', completed: false }
        );
      }
      if (conn.platform === 'youtube') {
        baseTasks.push(
          { id: 'fetch-youtube', label: 'Fetched YouTube channel data', completed: false },
          { id: 'analyze-youtube-style', label: 'Analyzed video style', completed: false }
        );
      }
    });

    baseTasks.push(
      { id: 'map-voice', label: 'Mapped your voice & tone', completed: false },
      { id: 'generate-dna', label: 'Generated your Creative DNA', completed: false }
    );

    setTasks(baseTasks);
  }, [connections]);

  useEffect(() => {
    // Mark tasks as completed based on progress
    const completedCount = Math.floor((progress / 100) * tasks.length);
    setTasks(prev =>
      prev.map((task, index) => ({
        ...task,
        completed: index < completedCount
      }))
    );
  }, [progress, tasks.length]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      {/* Animation */}
      <div className="relative">
        <div className="w-32 h-32 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 animate-pulse flex items-center justify-center">
          <Loader2 className="w-16 h-16 text-white animate-spin" />
        </div>
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 animate-pulse"></div>
      </div>

      {/* Title */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">
          Analyzing your creative DNA...
        </h2>
        <p className="text-gray-400">
          This takes about 15 seconds
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md">
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-center mt-2 text-sm text-gray-400">
          {progress}%
        </div>
      </div>

      {/* Task List */}
      <div className="w-full max-w-md space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              task.completed
                ? 'bg-green-500/10 border border-green-500/30'
                : 'bg-gray-800/50 border border-gray-700'
            }`}
          >
            {task.completed ? (
              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
            ) : (
              <div className="w-5 h-5 border-2 border-gray-600 rounded-full flex-shrink-0" />
            )}
            <span
              className={`text-sm ${
                task.completed ? 'text-green-400' : 'text-gray-400'
              }`}
            >
              {task.label}
            </span>
          </div>
        ))}
      </div>

      {/* Fun fact while waiting */}
      <div className="max-w-md text-center mt-8 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
        <p className="text-sm text-gray-300">
          💡 <strong>Fun fact:</strong> We're analyzing your content with the same AI that powers the chatbot. 
          This means every insight is tailored specifically to YOUR creative voice.
        </p>
      </div>
    </div>
  );
}
