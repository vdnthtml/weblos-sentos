'use client';

import { useState, useEffect } from 'react';
import { Twitter, Linkedin, Youtube, CheckCircle2, Loader2, Edit2 } from 'lucide-react';
import { PersonalDna } from '@/app/onboarding/page';

interface SocialConnection {
  platform: 'twitter' | 'linkedin' | 'youtube';
  username?: string;
  profileUrl?: string;
  channelId?: string;
  connected: boolean;
  data?: any;
}

export function ConnectAccountsSection() {
  const [connections, setConnections] = useState<SocialConnection[]>([
    { platform: 'twitter', connected: false },
    { platform: 'linkedin', connected: false },
    { platform: 'youtube', connected: false }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [dna, setDna] = useState<PersonalDna | null>(null);
  const [showDna, setShowDna] = useState(false);
  const [inputValues, setInputValues] = useState({
    twitter: '',
    linkedin: '',
    youtube: ''
  });

  // Helper: Add auth header for development (cookies don't work across ports)
  const getAuthHeaders = () => {
    const headers: any = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  };

  // Load existing connections and DNA
  useEffect(() => {
    loadConnections();
    loadDna();
  }, []);

  const loadConnections = async () => {
    try {
      const response = await fetch('/api/personalization/connections', {
        credentials: 'include',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const { connections: conns } = await response.json();
        setConnections(prev => prev.map(c => {
          const found = conns.find((conn: any) => conn.platform === c.platform);
          return found ? { ...c, connected: true, ...found } : c;
        }));
      }
    } catch (error) {
      console.error('Failed to load connections:', error);
    }
  };

  const loadDna = async () => {
    try {
      const response = await fetch('/api/personalization/dna', {
        credentials: 'include',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const { dna: dnaData } = await response.json();
        setDna(dnaData);
      }
    } catch (error) {
      // DNA might not exist yet, that's okay
    }
  };

  const handleConnect = async (platform: 'twitter' | 'linkedin' | 'youtube') => {
    setIsLoading(true);
    const value = inputValues[platform].trim();
    
    if (!value) {
      alert(`Please enter your ${platform === 'twitter' ? 'Twitter username' : platform === 'linkedin' ? 'LinkedIn profile URL' : 'YouTube channel ID or @handle'}`);
      setIsLoading(false);
      return;
    }

    try {
      let endpoint = '';
      let body: any = {};

      if (platform === 'twitter') {
        endpoint = '/api/personalization/connect-twitter';
        body = { username: value.replace('@', '') };
      } else if (platform === 'linkedin') {
        endpoint = '/api/personalization/connect-linkedin';
        body = { profileUrl: value };
      } else if (platform === 'youtube') {
        endpoint = '/api/personalization/connect-youtube';
        body = { channelId: value };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(body)
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(prev => prev.map(c =>
          c.platform === platform
            ? { ...c, connected: true, ...body, ...data.data }
            : c
        ));
        setInputValues(prev => ({ ...prev, [platform]: '' }));
        
        // If we have connections, offer to generate DNA
        const hasConnections = connections.some(c => c.connected) || platform;
        if (hasConnections) {
          // Auto-generate DNA if not exists
          if (!dna) {
            generateDna();
          }
        }
      } else {
        const error = await response.json();
        alert(error.message || `Failed to connect ${platform}`);
      }
    } catch (error: any) {
      alert(`Failed to connect ${platform}: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDna = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/personalization/generate-dna', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          connections: connections.filter(c => c.connected)
        })
      });

      if (response.ok) {
        const { dna: newDna } = await response.json();
        setDna(newDna);
        setShowDna(true);
      } else {
        throw new Error('Failed to generate DNA');
      }
    } catch (error) {
      alert('Failed to generate Creative DNA. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDnaMessage = (dna: PersonalDna): string => {
    let message = `🧬 **Your Creative DNA**\n\n`;
    message += `📝 **Your Writing Style**\n${dna.writingStyle}\n\n`;
    message += `🎯 **Your Content Themes**\n`;
    dna.contentThemes.forEach((theme, i) => {
      message += `${i + 1}. ${theme.theme} (${theme.percentage}%)\n`;
    });
    message += `\n🎭 **Your Voice & Tone**\n${dna.toneAndVoice}\n\n`;
    message += `💡 **Your Expertise**\n`;
    dna.expertiseAreas.forEach(area => {
      message += `• ${area}\n`;
    });
    message += `\n🚀 **Your Goals**\n${dna.goals}\n\n`;
    message += `👥 **Your Audience**\n${dna.audience}\n\n`;
    message += `🎬 **Your Video Style**\n${dna.videoPredictions}`;
    return message;
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333] rounded-xl p-6">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <span>🔗 Connect Your Accounts</span>
      </h2>
      <p className="text-gray-400 text-sm mb-6">
        Connect your social accounts to create your Creative DNA and get personalized chatbot responses.
      </p>

      {/* Connection Cards */}
      <div className="space-y-4 mb-6">
        {/* Twitter */}
        <div className={`border rounded-lg p-4 ${connections.find(c => c.platform === 'twitter')?.connected ? 'border-green-500/50 bg-green-500/5' : 'border-[#333] bg-[#0F0F0F]'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Twitter className="w-5 h-5 text-blue-400" />
              <span className="text-white font-medium">X/Twitter</span>
              {connections.find(c => c.platform === 'twitter')?.connected && (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              )}
            </div>
          </div>
          {!connections.find(c => c.platform === 'twitter')?.connected ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="@username"
                value={inputValues.twitter}
                onChange={(e) => setInputValues(prev => ({ ...prev, twitter: e.target.value }))}
                className="flex-1 bg-[#1A1A1A] border border-[#333] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={() => handleConnect('twitter')}
                disabled={isLoading || !inputValues.twitter.trim()}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg text-white text-sm transition-colors"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Connect'}
              </button>
            </div>
          ) : (
            <p className="text-green-400 text-sm">Connected: @{connections.find(c => c.platform === 'twitter')?.username}</p>
          )}
        </div>

        {/* LinkedIn */}
        <div className={`border rounded-lg p-4 ${connections.find(c => c.platform === 'linkedin')?.connected ? 'border-green-500/50 bg-green-500/5' : 'border-[#333] bg-[#0F0F0F]'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Linkedin className="w-5 h-5 text-blue-500" />
              <span className="text-white font-medium">LinkedIn</span>
              {connections.find(c => c.platform === 'linkedin')?.connected && (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              )}
            </div>
          </div>
          {!connections.find(c => c.platform === 'linkedin')?.connected ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="linkedin.com/in/yourname"
                value={inputValues.linkedin}
                onChange={(e) => setInputValues(prev => ({ ...prev, linkedin: e.target.value }))}
                className="flex-1 bg-[#1A1A1A] border border-[#333] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={() => handleConnect('linkedin')}
                disabled={isLoading || !inputValues.linkedin.trim()}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg text-white text-sm transition-colors"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Connect'}
              </button>
            </div>
          ) : (
            <p className="text-green-400 text-sm">Connected</p>
          )}
        </div>

        {/* YouTube */}
        <div className={`border rounded-lg p-4 ${connections.find(c => c.platform === 'youtube')?.connected ? 'border-green-500/50 bg-green-500/5' : 'border-[#333] bg-[#0F0F0F]'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Youtube className="w-5 h-5 text-red-500" />
              <span className="text-white font-medium">YouTube</span>
              {connections.find(c => c.platform === 'youtube')?.connected && (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              )}
            </div>
          </div>
          {!connections.find(c => c.platform === 'youtube')?.connected ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="@channel or channel ID"
                value={inputValues.youtube}
                onChange={(e) => setInputValues(prev => ({ ...prev, youtube: e.target.value }))}
                className="flex-1 bg-[#1A1A1A] border border-[#333] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={() => handleConnect('youtube')}
                disabled={isLoading || !inputValues.youtube.trim()}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg text-white text-sm transition-colors"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Connect'}
              </button>
            </div>
          ) : (
            <p className="text-green-400 text-sm">Connected: {connections.find(c => c.platform === 'youtube')?.channelId}</p>
          )}
        </div>
      </div>

      {/* DNA Section */}
      {dna && (
        <div className="mt-6 pt-6 border-t border-[#333]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <span>🧬</span> Your Creative DNA
            </h3>
            <button
              onClick={() => setShowDna(!showDna)}
              className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {showDna ? 'Hide' : 'View'}
            </button>
          </div>
          
          {showDna && (
            <div className="bg-[#0F0F0F] border border-[#333] rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap">
              {formatDnaMessage(dna).split('\n').map((line, i) => {
                if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
                  return <p key={i} className="font-semibold text-white mb-2">{line.replace(/\*\*/g, '')}</p>;
                }
                if (line.trim().startsWith('*') && !line.trim().startsWith('**')) {
                  return <p key={i} className="text-gray-400 italic mb-1">{line.replace(/^\*|\*$/g, '')}</p>;
                }
                if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                  return <p key={i} className="ml-4 mb-1">{line}</p>;
                }
                if (line.trim().match(/^\d+\./)) {
                  return <p key={i} className="ml-2 mb-1">{line}</p>;
                }
                return <p key={i} className="mb-1">{line || '\u00A0'}</p>;
              })}
            </div>
          )}
        </div>
      )}

      {/* Generate DNA Button */}
      {connections.some(c => c.connected) && !dna && (
        <button
          onClick={generateDna}
          disabled={isLoading}
          className="w-full mt-4 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating DNA...
            </>
          ) : (
            'Generate Creative DNA'
          )}
        </button>
      )}
    </div>
  );
}
