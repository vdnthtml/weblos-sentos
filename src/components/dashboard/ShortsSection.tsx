import React from 'react';
import { YouTubeVideo } from '@/services/youtubeService';

interface ShortsSectionProps {
    shorts: YouTubeVideo[];
}

export function ShortsSection({ shorts }: ShortsSectionProps) {
    if (shorts.length === 0) return null;

    return (
        <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
                <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-2.48 1.3-3.43 4.35-2.12 6.83l1.2.5L3.6 14.94c-1.84.96-2.53 3.23-1.56 5.06s3.24 2.53 5.07 1.56l8.5-4.5c2.48-1.3 3.43-4.35 2.12-6.83zM10 14.74v-5.48l4.88 2.74L10 14.74z" />
                </svg>
                <h2 className="text-2xl font-bold text-gray-900">Shorts</h2>
            </div>

            <div className="flex overflow-x-auto pb-6 gap-4 snap-x">
                {shorts.map((short) => (
                    <div
                        key={short.id}
                        className="flex-none w-[200px] snap-start group relative rounded-xl overflow-hidden aspect-[9/16] bg-gray-900 shadow-md hover:shadow-xl transition-all hover:-translate-y-1"
                    >
                        <img
                            src={short.thumbnailUrl}
                            alt={short.title}
                            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />

                        <div className="absolute bottom-0 left-0 right-0 p-3">
                            <h3 className="text-white font-medium text-sm line-clamp-2 mb-1" title={short.title}>
                                {short.title}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-gray-300">
                                <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                    {new Intl.NumberFormat('en-US', { notation: "compact" }).format(Number(short.viewCount))}
                                </span>
                            </div>
                        </div>

                        <a
                            href={`https://www.youtube.com/shorts/${short.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 z-10"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
