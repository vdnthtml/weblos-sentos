import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

export interface YouTubeVideo {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string;
    publishedAt: string;
    viewCount: string;
    likeCount: string;
    commentCount: string;
    duration: string;
    embedHtml: string;
    isShort: boolean;
}

export const youtubeService = {
    /**
     * Get OAuth URL for connecting YouTube
     */
    getAuthUrl: async (): Promise<string> => {
        const response = await axios.get(`${API_URL}/api/youtube/auth-url`, {
            withCredentials: true
        });
        return response.data.url;
    },

    /**
     * Get user's videos
     */
    getVideos: async (): Promise<YouTubeVideo[]> => {
        const response = await axios.get(`${API_URL}/api/youtube/videos`, {
            withCredentials: true
        });
        return response.data.videos;
    },

    /**
     * Get user's shorts
     */
    getShorts: async (): Promise<YouTubeVideo[]> => {
        const response = await axios.get(`${API_URL}/api/youtube/shorts`, {
            withCredentials: true
        });
        return response.data.shorts;
    }
};
