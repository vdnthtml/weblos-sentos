// Dashboard AI Service
import { ContentItem, DailyStat } from "@/types/dashboard-types";

export const analyzePerformance = async (
    recentContent: ContentItem[],
    stats: DailyStat[]
): Promise<string> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/social/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ recentContent, stats })
        });

        if (!response.ok) {
            throw new Error('Failed to fetch analysis');
        }

        const data = await response.json();
        return data.analysis || "Unable to generate insights at this time.";
    } catch (error) {
        console.error("Error analyzing performance:", error);
        return "Could not complete analysis. Please check your connection.";
    }
};
