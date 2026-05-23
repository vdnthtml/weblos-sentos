import { ContentItem, DailyStat, Topic, Platform, DashboardData } from '@/types/dashboard-types';
import { apiClient } from '@/lib/api';

/**
 * Fetches dashboard data from the backend API
 * Adapts the new /api/social endpoints to the DashboardData structure
 */
export async function fetchDashboardData(): Promise<DashboardData> {
    console.log("🔌 Fetching dashboard data from backend...");

    try {
        // Use cookies for auth (more reliable than localStorage tokens)
        const headers: any = {
            'Content-Type': 'application/json'
        };
        
        // Try to get token from localStorage as fallback, but prefer cookies
        const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
        if (idToken) {
            headers['Authorization'] = 'Bearer ' + idToken;
            console.log("🔐 Using localStorage token for dashboard API");
        } else {
            console.log("🔐 No localStorage token, relying on cookies");
        }

        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

        const [contentResponse, profilesResponse] = await Promise.all([
            fetch(`${baseUrl}/api/social/content?limit=50`, { headers, credentials: 'include' }),
            fetch(`${baseUrl}/api/social/profiles`, { headers, credentials: 'include' })
        ]);

        if (!contentResponse.ok) {
            const errorText = await contentResponse.text();
            console.error('❌ Content API error:', contentResponse.status, errorText);
            throw new Error(`Failed to fetch social content: ${contentResponse.status}`);
        }
        
        if (!profilesResponse.ok) {
            const errorText = await profilesResponse.text();
            console.error('❌ Profiles API error:', profilesResponse.status, errorText);
            throw new Error(`Failed to fetch social profiles: ${profilesResponse.status}`);
        }

        const contentData = await contentResponse.json();
        const profilesData = await profilesResponse.json();

        const linkedinPosts = contentData.content?.filter((c: any) => c.platform === 'linkedin') || [];
        const twitterPosts = contentData.content?.filter((c: any) => c.platform === 'twitter') || [];
        const youtubePosts = contentData.content?.filter((c: any) => c.platform === 'youtube') || [];
        
        // Show what platforms we actually got
        const platformBreakdown = (contentData.content || []).reduce((acc: any, item: any) => {
            const platform = item.platform || 'unknown';
            acc[platform] = (acc[platform] || 0) + 1;
            return acc;
        }, {});
        
        console.log(`📊 Dashboard API Response Summary:`, {
            totalContent: contentData.content?.length || 0,
            platformBreakdown: platformBreakdown,
            linkedin: {
                posts: linkedinPosts.length,
                hasProfile: !!profilesData.linkedin
            },
            twitter: {
                posts: twitterPosts.length,
                hasProfile: !!profilesData.twitter
            },
            youtube: {
                posts: youtubePosts.length,
                hasProfile: !!profilesData.youtube
            }
        });
        
        // Log full LinkedIn posts if any exist
        if (linkedinPosts.length > 0) {
            console.log(`✅ Found ${linkedinPosts.length} LinkedIn posts:`, linkedinPosts.map((p: any) => ({
                id: p.contentId,
                text: p.text?.substring(0, 100),
                url: p.url,
                createdAt: p.createdAt
            })));
        } else {
            console.warn(`⚠️ No LinkedIn posts found in response.`);
            console.warn(`📋 Platform breakdown:`, JSON.stringify(platformBreakdown, null, 2));
            console.warn(`📋 Sample content items (first 3):`, JSON.stringify((contentData.content || []).slice(0, 3).map((c: any) => ({
                platform: c.platform,
                contentId: c.contentId,
                text: c.text?.substring(0, 100),
                url: c.url
            })), null, 2));
        }

        const rawPosts = contentData.content || [];
        const profiles = profilesData || {};

        // Process Posts
        const posts: ContentItem[] = rawPosts.map((item: any) => {
            let platformEnum = Platform.TWITTER;
            if (item.platform === 'linkedin') platformEnum = Platform.LINKEDIN;
            if (item.platform === 'youtube') platformEnum = Platform.YOUTUBE;

            // For YouTube: prioritize title, fallback to text/description
            // For Twitter/LinkedIn: use text/description
            let snippetText = '';
            if (platformEnum === Platform.YOUTUBE) {
                // YouTube: STRICTLY use title first, never use description for snippet
                snippetText = item.title || '';
                
                // Debug logging
                if (!snippetText) {
                    console.warn(`⚠️ YouTube video ${item.contentId || item.id} missing title. Available fields:`, {
                        hasTitle: !!item.title,
                        hasText: !!item.text,
                        hasDescription: !!item.description,
                        textPreview: item.text?.substring(0, 50)
                    });
                }
                
                // If no title, try text (but this shouldn't happen if data is correct)
                if (!snippetText) {
                    snippetText = item.text || item.description || '';
                }
            } else {
                // Twitter/LinkedIn: use text or description
                snippetText = item.text || item.description || '';
            }
            
            return {
                id: item.contentId || item.id,
                platform: platformEnum,
                snippet: snippetText.substring(0, 50) + (snippetText.length > 50 ? "..." : ""),
                fullContent: item.text || item.description || item.title || '',
                date: new Date(item.createdAt).toLocaleDateString(),
                topic: "General", // Placeholder
                likes: item.metrics?.likes || 0,
                comments: item.metrics?.comments || 0,
                impressions: item.metrics?.views || 0,
                engagementRate: 0, // Calculate if possible
                viralityScore: 50, // Placeholder
                grade: 'B', // Placeholder
                url: item.url || '#',
                engagement: (item.metrics?.likes || 0) + (item.metrics?.comments || 0) + (item.metrics?.shares || 0),
                isShort: item.isShort,
                tags: item.tags,
                category: item.categoryId // Map categoryId to category name if possible, or just pass ID for now
            };
        });

        // Process Daily Stats (Mocking for now as we don't have historical aggregation yet)
        // In a real scenario, we'd aggregate posts by date
        const dailyStatsMap = new Map<string, DailyStat>();
        rawPosts.forEach((item: any) => {
            const date = new Date(item.createdAt).toLocaleDateString();
            if (!dailyStatsMap.has(date)) {
                dailyStatsMap.set(date, { date, twitter: 0, linkedin: 0, youtube: 0 });
            }
            const stat = dailyStatsMap.get(date)!;
            const engagement = (item.metrics?.likes || 0) + (item.metrics?.views || 0); // Use views/likes as proxy

            if (item.platform === 'twitter') stat.twitter += engagement;
            if (item.platform === 'linkedin') stat.linkedin += engagement;
            if (item.platform === 'youtube') stat.youtube += engagement;
        });

        const dailyStats = Array.from(dailyStatsMap.values())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        // Calculate Metrics
        const totalPosts = posts.length;
        const totalEngagements = posts.reduce((sum, p) => sum + p.engagement, 0);
        const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
        const totalComments = posts.reduce((sum, p) => sum + p.comments, 0);

        const adaptedData: DashboardData = {
            posts,
            dailyStats: dailyStats.length > 0 ? dailyStats : generateMockDailyStats(), // Fallback to mock if no data
            topics: [
                { name: "AI Agents", score: 85, volume: 40, sentiment: 'positive' },
                { name: "SaaS", score: 65, volume: 30, sentiment: 'neutral' }
            ],
            metrics: {
                totalPosts,
                totalEngagements,
                totalLikes,
                totalComments,
                postsGrowth: "+5%",
                engagementsGrowth: "+12%",
                avgPostsPerWeek: Math.round(totalPosts / 4) || 0,
                efficiency: "HIGH"
            },
            connectedProfiles: {
                twitter: !!profiles.twitter,
                linkedin: !!profiles.linkedin,
                youtube: !!profiles.youtube
            },
            lastSynced: new Date().toISOString()
        };

        return adaptedData;

    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Return empty/mock data on error to prevent crash
        return {
            posts: [],
            dailyStats: generateMockDailyStats(),
            topics: [],
            metrics: { totalPosts: 0, totalEngagements: 0, totalLikes: 0, totalComments: 0 },
            connectedProfiles: { twitter: false, linkedin: false, youtube: false },
            lastSynced: new Date().toISOString()
        };
    }
}

function generateMockDailyStats(): DailyStat[] {
    const stats: DailyStat[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        stats.push({
            date: d.toLocaleDateString(),
            twitter: Math.floor(Math.random() * 1000),
            linkedin: Math.floor(Math.random() * 500),
            youtube: Math.floor(Math.random() * 2000)
        });
    }
    return stats;
}
