import { GoogleGenAI } from "@google/genai";
import { Candidate } from "../types";

export const generateElectionReport = async (candidates: Candidate[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return "API Key not found. Please set the API Key in the environment to generate the report.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Construct the data prompt
    const resultsSummary = candidates.map(c => 
      `${c.name} (${c.party}): ${c.voteCount} votes`
    ).join('\n');

    const prompt = `
      You are a senior political analyst. Analyze the following election results and write a short, professional news-style summary (approx 150 words).
      Highlight the winner, the margin of victory, and any notable observations about the vote distribution.
      
      Results:
      ${resultsSummary}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis could not be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate election report due to an API error.";
  }
};
