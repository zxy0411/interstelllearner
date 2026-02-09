
import { GoogleGenAI, Type } from "@google/genai";
import { WordInfo } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function fetchWordsDetails(words: string[]): Promise<WordInfo[]> {
  if (words.length === 0) return [];

  const prompt = `Please provide detailed info for the following English words: ${words.join(", ")}. 
  For each word, provide its part of speech (pos), a concise Chinese translation, and a short English definition.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            pos: { type: Type.STRING },
            translation: { type: Type.STRING },
            definition: { type: Type.STRING },
          },
          required: ["word", "pos", "translation", "definition"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text);
    return data as WordInfo[];
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return words.map(w => ({
      word: w,
      pos: "n/a",
      translation: "解析失败",
      definition: "Translation failed"
    }));
  }
}
