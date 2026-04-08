import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DiscoveryResult {
  title: string;
  essence: string;
  insights: string[];
  creativeSpark: string;
  vibe: {
    colors: string[];
    mood: string;
  };
}

export async function generateDiscovery(topic: string): Promise<DiscoveryResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Explore the topic: "${topic}". Provide a creative and insightful discovery card.`,
    config: {
      systemInstruction: "You are a world-class curator and creative thinker. Your goal is to turn any topic into a 'Discovery Card' that is both informative and inspiring. Be poetic yet precise.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          essence: { type: Type.STRING, description: "A one-sentence poetic summary of the topic." },
          insights: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3-4 deep insights or surprising facts."
          },
          creativeSpark: { type: Type.STRING, description: "A creative challenge or prompt for the user." },
          vibe: {
            type: Type.OBJECT,
            properties: {
              colors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "2-3 hex colors that represent the topic's mood." },
              mood: { type: Type.STRING, description: "A single word describing the aesthetic vibe." }
            },
            required: ["colors", "mood"]
          }
        },
        required: ["title", "essence", "insights", "creativeSpark", "vibe"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("The spark flickered out. Try again?");
  }
}

export const RANDOM_TOPICS = [
  "The geometry of jazz",
  "Bioluminescence in the deep sea",
  "The philosophy of Wabi-sabi",
  "Cyberpunk architecture",
  "The secret life of mycelium",
  "Ancient library of Alexandria",
  "The physics of a perfect cup of coffee",
  "Mars colonization aesthetics",
  "The history of the color blue",
  "Quantum entanglement for poets"
];
