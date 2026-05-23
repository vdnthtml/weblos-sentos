'use client';

import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Youtube, FileVideo } from 'lucide-react';
import { FileUpload } from '@/components/aceternity/file-upload';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadOptionsProps {
    onFileSelect: (files: File[]) => void;
    onUrlSubmit: (urls: string[]) => void;
}

export function UploadOptions({ onFileSelect, onUrlSubmit }: UploadOptionsProps) {
    const [mode, setMode] = useState<'file' | 'url' | null>(null);
    const [url, setUrl] = useState('');

    const handleUrlSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url.trim()) {
            // Split by newline, trim, and filter out empty strings
            const urlArray = url
                .split('\n')
                .map(u => u.trim())
                .filter(u => u.length > 0);
            
            if (urlArray.length > 0) {
                onUrlSubmit(urlArray);
                setUrl(''); // Clear input after submit
            }
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            {!mode ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                        onClick={() => setMode('file')}
                        className="flex flex-col items-center justify-center p-8 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:bg-neutral-800/80 hover:border-blue-500/30 transition-all group backdrop-blur-sm"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            <FileVideo className="w-7 h-7 text-blue-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Upload Video File</h3>
                        <p className="text-sm text-neutral-400 text-center leading-relaxed">
                            Upload MP4, MOV, or AVI files directly from your device
                        </p>
                    </button>

                    <button
                        onClick={() => setMode('url')}
                        className="flex flex-col items-center justify-center p-8 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:bg-neutral-800/80 hover:border-red-500/30 transition-all group backdrop-blur-sm"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            <Youtube className="w-7 h-7 text-red-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Paste YouTube Link</h3>
                        <p className="text-sm text-neutral-400 text-center leading-relaxed">
                            Analyze any public YouTube video by pasting the URL
                        </p>
                    </button>
                </div>
            ) : (
                <div className="bg-neutral-900/50 backdrop-blur-md rounded-2xl border border-neutral-800 p-6 relative">
                    <button
                        onClick={() => setMode(null)}
                        className="absolute top-4 right-4 text-neutral-400 hover:text-white text-sm font-medium transition-colors"
                    >
                        Cancel
                    </button>

                    {mode === 'file' ? (
                        <div className="mt-2">
                            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-500/10">
                                    <FileVideo className="w-5 h-5 text-blue-400" />
                                </div>
                                Upload Video File
                            </h3>
                            <FileUpload onChange={onFileSelect} showYouTubeOption={false} />
                        </div>
                    ) : (
                        <div className="mt-2">
                            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-red-500/10">
                                    <Youtube className="w-5 h-5 text-red-400" />
                                </div>
                                Paste YouTube Link{url.trim() && url.trim().split('\n').filter(u => u.trim()).length > 1 ? 's' : ''}
                            </h3>
                            <form onSubmit={handleUrlSubmit} className="space-y-4">
                                <textarea
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="https://www.youtube.com/watch?v=...&#10;https://www.youtube.com/watch?v=...&#10;(One URL per line)"
                                    rows={4}
                                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all resize-none"
                                    autoFocus
                                />
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-neutral-500">
                                        Paste one or more YouTube URLs (one per line)
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={!url.trim()}
                                        className="bg-gradient-to-r from-blue-600 to-violet-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        Analyze {url.trim() && url.trim().split('\n').filter(u => u.trim()).length > 1 ? 'All' : ''}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
