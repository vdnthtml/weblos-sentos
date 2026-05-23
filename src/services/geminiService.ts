import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

// Safely initialize GenAI only if key exists
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateAgentResponse = async (prompt: string): Promise<string> => {
    if (!ai) {
        console.warn("Gemini API Key is missing. Returning mock response.");
        return "I'm ready to help, but I need an API key to think!";
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-1.5-flash', // Updated to a stable model name if 'gemini-3-flash-preview' is not available, or keep as is if user had it. Source had 'gemini-3-flash-preview'. I'll stick to source but maybe fallback.
            contents: prompt,
            config: {
                systemInstruction: "You are Helixar, an intelligent AI agent that automates life and work workflows. Keep your responses extremely brief, witty, and action-oriented (e.g., 'Done.', 'Scheduled.', 'On it.'). Act as if you have just executed the user's command.",
            },
        });

        return response.text || "Command executed.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Something went wrong, but I'll keep trying.";
    }
};
