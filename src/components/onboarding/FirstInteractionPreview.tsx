'use client';

import { useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { PersonalDna } from '@/app/onboarding/page';

interface FirstInteractionPreviewProps {
  dna: PersonalDna;
  onFinish: () => void;
}

export function FirstInteractionPreview({ dna, onFinish }: FirstInteractionPreviewProps) {
  const [showExample, setShowExample] = useState(true);

  // Generate a personalized example based on DNA
  const generatePersonalizedResponse = () => {
    const firstTheme = dna.contentThemes[0]?.theme || 'your content';
    const writingStyleHint = dna.writingStyle.toLowerCase().includes('punchy') 
      ? 'punchy and direct' 
      : 'engaging';

    return `Your hook is weaker than your usual ${writingStyleHint} style. Based on your ${firstTheme} content, you usually nail the first sentence - that's what makes your audience stop scrolling.

But this video opens with something generic. Let's fix that.

Try: Start with a bold statement or contrarian take - it mirrors your voice perfectly. Your audience expects you to cut through the noise, not add to it.

Want me to analyze the rest of the video?`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full">
          <Sparkles className="w-5 h-5 text-purple-500" />
          <span className="text-purple-400 font-medium">DNA Activated!</span>
        </div>
        <h1 className="text-4xl font-bold text-white">
          Here's how I'll talk to you
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          I know YOUR voice. Not generic advice.
        </p>
      </div>

      {/* Chat Preview */}
      <div className="max-w-3xl mx-auto">
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl overflow-hidden">
          {/* Chat Header */}
          <div className="bg-gray-900/80 border-b border-gray-700 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Helixar AI</h3>
                <p className="text-xs text-gray-400">Your Personal Video Coach</p>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="p-6 space-y-4 min-h-[400px]">
            {/* User Message */}
            <div className="flex justify-end">
              <div className="max-w-[80%] bg-purple-600 rounded-2xl rounded-tr-sm px-4 py-3">
                <p className="text-white">How's my hook in this video?</p>
              </div>
            </div>

            {/* AI Response */}
            <div className="flex justify-start">
              <div className="max-w-[85%] bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-gray-200 whitespace-pre-line leading-relaxed">
                    {generatePersonalizedResponse()}
                  </p>
                </div>
              </div>
            </div>

            {/* Highlight Box */}
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-green-400">
                    See the difference?
                  </p>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>✓ References your actual writing style</li>
                    <li>✓ Connects to your content themes</li>
                    <li>✓ Speaks in your voice, not corporate jargon</li>
                    <li>✓ Gives you actionable advice tailored to YOUR audience</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Before/After Comparison */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-red-400 mb-2">❌ Generic AI</h4>
            <p className="text-xs text-gray-400">
              "Your hook could be improved. Try making it more engaging to capture viewer attention."
            </p>
          </div>
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-green-400 mb-2">✅ Helixar DNA-Powered</h4>
            <p className="text-xs text-gray-400">
              "Your hook is weaker than your usual {dna.writingStyle.split('.')[0].toLowerCase()}. Your audience expects you to cut through the noise."
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center space-y-4">
        <button
          onClick={onFinish}
          className="px-12 py-5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-bold text-xl transition-all transform hover:scale-105 shadow-xl shadow-purple-500/50"
        >
          Start Uploading Videos →
        </button>
        <p className="text-gray-400 text-sm">
          Your Creative DNA is saved and will power every conversation
        </p>
      </div>

      {/* Feature Highlight */}
      <div className="max-w-2xl mx-auto mt-12 grid grid-cols-3 gap-4">
        <div className="text-center space-y-2">
          <div className="text-3xl">🎯</div>
          <p className="text-sm font-medium text-white">Hyper-Personalized</p>
          <p className="text-xs text-gray-400">Every response tailored to YOUR voice</p>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl">🧠</div>
          <p className="text-sm font-medium text-white">Always Learning</p>
          <p className="text-xs text-gray-400">DNA evolves with your content</p>
        </div>
        <div className="text-center space-y-2">
          <div className="text-3xl">⚡</div>
          <p className="text-sm font-medium text-white">Actionable Insights</p>
          <p className="text-xs text-gray-400">Not generic advice, real tactics</p>
        </div>
      </div>
    </div>
  );
}
