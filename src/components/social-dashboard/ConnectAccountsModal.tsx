import React, { useState } from 'react';
import { X, Twitter, Linkedin, Youtube, Loader2, Check, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface ConnectAccountsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    connectedProfiles: {
        twitter: boolean;
        linkedin: boolean;
        youtube: boolean;
    };
}

const XLogo = ({ size = 16, className = "" }: { size?: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

export const ConnectAccountsModal: React.FC<ConnectAccountsModalProps> = ({ isOpen, onClose, onSuccess, connectedProfiles }) => {
    const [activeTab, setActiveTab] = useState<'twitter' | 'linkedin' | 'youtube'>('twitter');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const [reconnectMode, setReconnectMode] = useState({ twitter: false, linkedin: false });

    // Form states
    const [twitterUsername, setTwitterUsername] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');

    if (!isOpen) return null;

    const handleTwitterConnect = async () => {
        if (!twitterUsername) return;
        setIsLoading(true);
        setError(null);
        try {
            // Use personalization endpoint which saves to both connections and content tables
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/personalization/connect-twitter`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username: twitterUsername.replace('@', '') })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || data.error || 'Failed to connect Twitter');
            }

            setSuccessMsg(`Twitter connected successfully! ${data.metadata?.tweetsAnalyzed || 0} tweets loaded.`);
            setTimeout(() => {
                setSuccessMsg(null);
                setReconnectMode(prev => ({ ...prev, twitter: false }));
                onSuccess(); // This will refresh the dashboard
            }, 2000); // Give it more time to save data
        } catch (err: any) {
            setError(err.message || 'Failed to connect Twitter');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLinkedinConnect = async () => {
        if (!linkedinUrl) return;
        setIsLoading(true);
        setError(null);
        try {
            // Use personalization endpoint which saves to both connections and content tables
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/personalization/connect-linkedin`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ profileUrl: linkedinUrl })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || data.error || 'Failed to connect LinkedIn');
            }

            setSuccessMsg(`LinkedIn connected successfully! ${data.metadata?.postsAnalyzed || 0} posts loaded.`);
            setTimeout(() => {
                setSuccessMsg(null);
                setReconnectMode(prev => ({ ...prev, linkedin: false }));
                onSuccess(); // This will refresh the dashboard
            }, 2000); // Give it more time to save data
        } catch (err: any) {
            setError(err.message || 'Failed to connect LinkedIn');
        } finally {
            setIsLoading(false);
        }
    };

    const handleYoutubeConnect = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/youtube/auth-url`, {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error('Failed to get auth URL');
            }
        } catch (err: any) {
            setError(err.message);
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#101010] rounded-2xl border border-white/10 w-full max-w-md overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                    <h3 className="font-bold text-white">Connect Accounts</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('twitter')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'twitter' ? 'text-white border-b-2 border-blue-500 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <XLogo size={14} className={connectedProfiles.twitter ? "text-green-500" : ""} />
                            {connectedProfiles.twitter ? "X (Connected)" : "X (Twitter)"}
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('linkedin')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'linkedin' ? 'text-white border-b-2 border-blue-700 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Linkedin size={16} className={connectedProfiles.linkedin ? "text-green-500" : ""} />
                            {connectedProfiles.linkedin ? "LinkedIn (Connected)" : "LinkedIn"}
                            {!connectedProfiles.linkedin && (
                                <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-bold">COMING SOON</span>
                            )}
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('youtube')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'youtube' ? 'text-white border-b-2 border-red-600 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Youtube size={16} className={connectedProfiles.youtube ? "text-green-500" : ""} />
                            {connectedProfiles.youtube ? "YouTube (Connected)" : "YouTube"}
                        </div>
                    </button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    {successMsg && (
                        <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-2 text-green-400 text-sm">
                            <Check size={16} /> {successMsg}
                        </div>
                    )}

                    {activeTab === 'twitter' && (
                        <div className="space-y-4">
                            {connectedProfiles.twitter && !reconnectMode.twitter ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Check size={32} className="text-green-500" />
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-2">Twitter Connected</h3>
                                    <p className="text-gray-400 text-sm mb-6">Your Twitter account is successfully connected and syncing.</p>
                                    <button
                                        onClick={() => setReconnectMode(prev => ({ ...prev, twitter: true }))}
                                        className="px-4 py-2 bg-[#262626] text-white font-bold rounded-lg hover:bg-[#333] transition-colors text-xs"
                                    >
                                        Reconnect / Switch Account
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">X (Twitter) Username</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                                            <input
                                                type="text"
                                                value={twitterUsername}
                                                onChange={(e) => setTwitterUsername(e.target.value)}
                                                placeholder="username"
                                                className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg py-2 pl-8 pr-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleTwitterConnect}
                                        disabled={isLoading || !twitterUsername}
                                        className="w-full py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Twitter size={16} />}
                                        Connect Twitter
                                    </button>
                                    {reconnectMode.twitter && (
                                        <button
                                            onClick={() => setReconnectMode(prev => ({ ...prev, twitter: false }))}
                                            className="w-full py-2 text-gray-500 hover:text-white text-xs"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {activeTab === 'linkedin' && (
                        <div className="space-y-4">
                            {/* Coming Soon State */}
                            <div className="text-center py-8 relative">
                                <div className="blur-sm opacity-50">
                                    <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Linkedin size={32} className="text-blue-500" />
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-2">LinkedIn</h3>
                                    <p className="text-gray-400 text-sm mb-6">Connect your LinkedIn account to analyze your posts and engagement.</p>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">LinkedIn Profile URL</label>
                                        <input
                                            type="text"
                                            placeholder="https://linkedin.com/in/username"
                                            disabled
                                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg py-2 px-3 text-gray-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <button
                                        disabled
                                        className="w-full py-2 bg-[#0077b5]/50 text-gray-500 font-bold rounded-lg cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                                    >
                                        <Linkedin size={16} />
                                        Connect LinkedIn
                                    </button>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-[#101010]/95 backdrop-blur-sm border border-white/20 rounded-xl px-6 py-4 shadow-2xl">
                                        <div className="text-center">
                                            <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold mb-2">
                                                <span>🚧</span>
                                                <span>COMING SOON</span>
                                            </div>
                                            <p className="text-gray-400 text-xs mt-2">LinkedIn integration is currently unavailable</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'youtube' && (
                        <div className="space-y-4 text-center py-4">
                            {connectedProfiles.youtube ? (
                                <div className="text-center py-4">
                                    <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Check size={32} className="text-green-500" />
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-2">YouTube Connected</h3>
                                    <p className="text-gray-400 text-sm mb-4">Your YouTube channel is successfully connected and syncing.</p>
                                    <button
                                        onClick={handleYoutubeConnect}
                                        disabled={isLoading}
                                        className="w-full py-2 bg-[#262626] text-white font-bold rounded-lg hover:bg-[#333] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Youtube size={16} />}
                                        Reconnect / Switch Account
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-red-600/10 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <Youtube size={32} className="text-red-600" />
                                    </div>
                                    <p className="text-gray-400 text-sm mb-4">
                                        Connect your YouTube channel to analyze your video performance and audience engagement.
                                    </p>
                                    <button
                                        onClick={handleYoutubeConnect}
                                        disabled={isLoading}
                                        className="w-full py-2 bg-[#FF0000] text-white font-bold rounded-lg hover:bg-[#cc0000] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Youtube size={16} />}
                                        Connect with Google
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
