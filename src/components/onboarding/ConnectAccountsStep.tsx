'use client';

import { useState } from 'react';
import { Twitter, Linkedin, Youtube, CheckCircle2, Loader2 } from 'lucide-react';
import { SocialConnection } from '@/app/onboarding/page';

interface ConnectAccountsStepProps {
  connections: SocialConnection[];
  onConnect: (platform: 'twitter' | 'linkedin' | 'youtube', data: any) => void;
  onContinue: () => void;
}

export function ConnectAccountsStep({ connections, onConnect, onContinue }: ConnectAccountsStepProps) {
  const [twitterUsername, setTwitterUsername] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [youtubeChannel, setYoutubeChannel] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const isTwitterConnected = connections.find(c => c.platform === 'twitter')?.connected;
  const isLinkedinConnected = connections.find(c => c.platform === 'linkedin')?.connected;
  const isYoutubeConnected = connections.find(c => c.platform === 'youtube')?.connected;

  const hasAnyConnection = connections.some(c => c.connected);

  const handleTwitterConnect = async () => {
    if (!twitterUsername.trim()) {
      alert('Please enter your Twitter username');
      return;
    }

    setLoading('twitter');
    try {
      const response = await fetch('/api/personalization/connect-twitter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: twitterUsername.trim().replace('@', '') })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to connect Twitter');
      }

      const data = await response.json();
      onConnect('twitter', { username: twitterUsername, ...data });
    } catch (error: any) {
      console.error('Twitter connection error:', error);
      alert(error.message || 'Failed to connect Twitter account. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleLinkedinConnect = async () => {
    if (!linkedinUrl.trim()) {
      alert('Please enter your LinkedIn profile URL');
      return;
    }

    setLoading('linkedin');
    try {
      const response = await fetch('/api/personalization/connect-linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ profileUrl: linkedinUrl.trim() })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to connect LinkedIn');
      }

      const data = await response.json();
      onConnect('linkedin', { profileUrl: linkedinUrl, ...data });
    } catch (error: any) {
      console.error('LinkedIn connection error:', error);
      alert(error.message || 'Failed to connect LinkedIn account. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleYoutubeConnect = async () => {
    if (!youtubeChannel.trim()) {
      alert('Please enter your YouTube channel ID or handle');
      return;
    }

    setLoading('youtube');
    try {
      const response = await fetch('/api/personalization/connect-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ channelId: youtubeChannel.trim() })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to connect YouTube');
      }

      const data = await response.json();
      onConnect('youtube', { channelId: youtubeChannel, ...data });
    } catch (error: any) {
      console.error('YouTube connection error:', error);
      alert(error.message || 'Failed to connect YouTube channel. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-block p-4 bg-purple-500/10 rounded-full mb-4">
          <div className="text-6xl">🧬</div>
        </div>
        <h1 className="text-4xl font-bold text-white">
          Before you upload your first video
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Let's understand YOUR creative voice so I can coach you like a real person, not a generic AI.
        </p>
        <p className="text-gray-400">This takes 30 seconds.</p>
      </div>

      {/* Connection Cards */}
      <div className="space-y-4 max-w-2xl mx-auto">
        {/* Twitter/X Card */}
        <div className={`bg-gray-800/50 backdrop-blur-sm border ${isTwitterConnected ? 'border-green-500' : 'border-gray-700'} rounded-xl p-6 transition-all`}>
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-lg ${isTwitterConnected ? 'bg-green-500/20' : 'bg-blue-500/20'}`}>
              {isTwitterConnected ? (
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              ) : (
                <Twitter className="w-6 h-6 text-blue-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-white">
                  X / Twitter
                </h3>
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                  Recommended
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Let me analyze your writing style and voice
              </p>
              
              {!isTwitterConnected ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="@username"
                    value={twitterUsername}
                    onChange={(e) => setTwitterUsername(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    disabled={loading === 'twitter'}
                  />
                  <button
                    onClick={handleTwitterConnect}
                    disabled={loading === 'twitter'}
                    className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    {loading === 'twitter' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Connect'
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Connected as @{connections.find(c => c.platform === 'twitter')?.data?.username}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LinkedIn Card */}
        <div className={`bg-gray-800/50 backdrop-blur-sm border ${isLinkedinConnected ? 'border-green-500' : 'border-gray-700'} rounded-xl p-6 transition-all`}>
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-lg ${isLinkedinConnected ? 'bg-green-500/20' : 'bg-blue-600/20'}`}>
              {isLinkedinConnected ? (
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              ) : (
                <Linkedin className="w-6 h-6 text-blue-600" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-white">
                  LinkedIn
                </h3>
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                  Recommended
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Understand your professional voice and content themes
              </p>
              
              {!isLinkedinConnected ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="linkedin.com/in/yourprofile"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    disabled={loading === 'linkedin'}
                  />
                  <button
                    onClick={handleLinkedinConnect}
                    disabled={loading === 'linkedin'}
                    className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    {loading === 'linkedin' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Connect'
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* YouTube Card */}
        <div className={`bg-gray-800/50 backdrop-blur-sm border ${isYoutubeConnected ? 'border-green-500' : 'border-gray-700'} rounded-xl p-6 transition-all`}>
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-lg ${isYoutubeConnected ? 'bg-green-500/20' : 'bg-red-600/20'}`}>
              {isYoutubeConnected ? (
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              ) : (
                <Youtube className="w-6 h-6 text-red-600" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-white">
                  YouTube
                </h3>
                <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                See your existing video style and content patterns
              </p>
              
              {!isYoutubeConnected ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Channel ID or @handle"
                    value={youtubeChannel}
                    onChange={(e) => setYoutubeChannel(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    disabled={loading === 'youtube'}
                  />
                  <button
                    onClick={handleYoutubeConnect}
                    disabled={loading === 'youtube'}
                    className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    {loading === 'youtube' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Connect'
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex justify-center gap-4 pt-8">
        <button
          onClick={onContinue}
          disabled={!hasAnyConnection}
          className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 ${
            hasAnyConnection
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          {hasAnyConnection ? 'Analyze My Creative DNA →' : 'Connect at least one account'}
        </button>
      </div>

      {/* Helper Text */}
      <p className="text-center text-sm text-gray-500">
        The more accounts you connect, the better I'll understand your creative voice
      </p>

      {/* Skip Option */}
      <div className="text-center mt-6">
        <p className="text-gray-400 text-sm mb-2">
          Not ready to connect accounts?
        </p>
        <button
          onClick={async () => {
            // Mark as skipped
            try {
              await fetch('/api/personalization/mark-skipped', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
              });
            } catch (error) {
              console.error('Failed to mark onboarding skipped:', error);
            }
            window.location.href = '/upload';
          }}
          className="text-purple-400 hover:text-purple-300 text-sm underline transition-colors"
        >
          Skip onboarding and start uploading videos
        </button>
      </div>
    </div>
  );
}
