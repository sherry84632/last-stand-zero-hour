import { GoogleGenAI } from "@google/genai";
import { GameStats } from "../types";

// Initialize Gemini API
// Note: We safely ignore the case where API_KEY is missing for the UI, 
// but the functionality will gracefully degrade.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateSurvivalReport = async (stats: GameStats): Promise<string> => {
  if (!apiKey) {
    return "Mission Failed. Connection to HQ lost (No API Key).";
  }

  try {
    const prompt = `
      You are a gritty, sarcastic military commander debriefing a fallen soldier in a zombie apocalypse.
      
      Here are the soldier's final stats:
      - Zombies Killed: ${stats.kills}
      - Time Survived: ${stats.timeSurvived.toFixed(1)} seconds
      - Shots Fired: ${stats.shotsFired}
      - Accuracy: ${Math.round(stats.accuracy * 100)}%
      
      Write a short (2-3 sentences max) obituary or performance review. 
      If they did poorly (low kills/time), mock them. 
      If they did well, give them a grudging respect.
      Output PLAIN TEXT only.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Static... The signal is gone.";
  } catch (error) {
    console.error("Failed to generate AI report:", error);
    return "Mission Failed. Transmission interrupted.";
  }
};
