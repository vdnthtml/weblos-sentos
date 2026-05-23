'use client';

import { useState } from 'react';
import { Edit2, Save, RotateCcw, Sparkles } from 'lucide-react';
import { PersonalDna } from '@/app/onboarding/page';

interface DnaRevealStepProps {
  dna: PersonalDna;
  userName: string;
  onEdit: (updatedDna: PersonalDna) => void;
  onContinue: () => void;
}

export function DnaRevealStep({ dna, userName, onEdit, onContinue }: DnaRevealStepProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDna, setEditedDna] = useState<PersonalDna>(dna);

  const handleSave = () => {
    onEdit(editedDna);
    setIsEditing(false);
  };

  const handleReset = () => {
    setEditedDna(dna);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full">
          <Sparkles className="w-5 h-5 text-green-500" />
          <span className="text-green-400 font-medium">Analysis Complete!</span>
        </div>
        <h1 className="text-4xl font-bold text-white">
          🧬 YOUR CREATIVE DNA
        </h1>
        <div className="h-1 w-32 mx-auto bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
      </div>

      {/* DNA Profile */}
      <div className="max-w-3xl mx-auto bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 space-y-6">
        {/* Greeting */}
        <div className="text-gray-300">
          <p className="text-lg">Hi <span className="text-white font-semibold">{userName}</span>,</p>
          <p className="mt-2">
            After analyzing your content, here's what makes your creative voice unique:
          </p>
        </div>

        {/* Writing Style */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              📝 YOUR WRITING STYLE
            </h3>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>
          {isEditing ? (
            <textarea
              value={editedDna.writingStyle}
              onChange={(e) => setEditedDna({ ...editedDna, writingStyle: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-purple-500"
              rows={4}
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{editedDna.writingStyle}</p>
          )}
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Content Themes */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">🎯 YOUR CONTENT THEMES</h3>
          <div className="space-y-2">
            {editedDna.contentThemes.map((theme, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-300">{theme.theme}</span>
                    <span className="text-sm text-gray-500">{theme.percentage}%</span>
                  </div>
                  <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                      style={{ width: `${theme.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Tone & Voice */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">🎭 YOUR TONE & VOICE</h3>
          {isEditing ? (
            <textarea
              value={editedDna.toneAndVoice}
              onChange={(e) => setEditedDna({ ...editedDna, toneAndVoice: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-purple-500"
              rows={3}
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{editedDna.toneAndVoice}</p>
          )}
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Expertise Areas */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">💡 YOUR EXPERTISE AREAS</h3>
          <ul className="space-y-2">
            {editedDna.expertiseAreas.map((area, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-300">
                <span className="text-purple-400 mt-1">•</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Goals */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">🚀 YOUR GOALS</h3>
          {isEditing ? (
            <textarea
              value={editedDna.goals}
              onChange={(e) => setEditedDna({ ...editedDna, goals: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-purple-500"
              rows={3}
              placeholder="What are you trying to achieve with your content?"
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{editedDna.goals}</p>
          )}
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Audience */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">👥 YOUR AUDIENCE</h3>
          {isEditing ? (
            <textarea
              value={editedDna.audience}
              onChange={(e) => setEditedDna({ ...editedDna, audience: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-purple-500"
              rows={3}
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{editedDna.audience}</p>
          )}
        </div>

        <div className="border-t border-gray-700"></div>

        {/* Video Predictions */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">🎬 YOUR VIDEO STYLE (we predict)</h3>
          {isEditing ? (
            <textarea
              value={editedDna.videoPredictions}
              onChange={(e) => setEditedDna({ ...editedDna, videoPredictions: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none focus:border-purple-500"
              rows={4}
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{editedDna.videoPredictions}</p>
          )}
        </div>

        {/* Footer Message */}
        <div className="border-t border-gray-700 pt-6">
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
            <p className="text-gray-300 text-center">
              💬 This becomes my foundation for coaching you. When you upload videos, 
              I'll analyze them through the lens of YOUR voice, YOUR audience, YOUR goals.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        {isEditing ? (
          <>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Reset to AI Analysis
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-purple-500/50 flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Changes
            </button>
          </>
        ) : (
          <button
            onClick={onContinue}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg shadow-purple-500/50"
          >
            Looks Good, Let's Go →
          </button>
        )}
      </div>
    </div>
  );
}
