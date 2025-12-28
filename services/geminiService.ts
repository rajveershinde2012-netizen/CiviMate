
import { GoogleGenAI, Type } from "@google/genai";
import { CivicResponse, AppLanguage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const civicResponseSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: 'The main problem category from: Garbage Management, Water Supply, Traffic, Public Safety, Education.',
    },
    detectedLanguage: {
      type: Type.STRING,
      description: 'The name of the language used for the local response.',
    },
    problemExplanation: {
      type: Type.STRING,
      description: 'A simple explanation of the problem in English.',
    },
    localExplanation: {
      type: Type.STRING,
      description: 'A simple explanation of the problem in the requested language using its native script.',
    },
    immediateSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of 3-5 immediate steps in the requested language.',
    },
    preventiveTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of awareness/preventive tips in the requested language.',
    },
  },
  required: ['category', 'detectedLanguage', 'problemExplanation', 'localExplanation', 'immediateSteps', 'preventiveTips'],
};

export const analyzeComplaint = async (complaint: string, targetLanguage: AppLanguage): Promise<CivicResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an AI Civic Assistant. 
      The user is reporting a problem: "${complaint}".
      
      REQUEST:
      1. Provide the analysis and advice in ${targetLanguage}.
      2. If ${targetLanguage} is not English (e.g., Hindi, Telugu, Marathi), use the native script (Devanagari for Hindi/Marathi, Telugu script for Telugu).
      3. The 'problemExplanation' field must always be in simple English for administrative reference.
      4. The 'localExplanation', 'immediateSteps', and 'preventiveTips' must be in ${targetLanguage}.
      5. Classify the problem into a category.
      6. Return valid JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: civicResponseSchema,
        temperature: 0.7,
      },
    });

    if (!response.text) {
      throw new Error("No response received from the AI.");
    }

    const data = JSON.parse(response.text.trim());
    return data as CivicResponse;
  } catch (error) {
    console.error("Error analyzing complaint:", error);
    throw error;
  }
};
