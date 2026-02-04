
import { GoogleGenAI, Type } from "@google/genai";
import { Meal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const NUTRITION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    calories: { type: Type.NUMBER },
    macros: {
      type: Type.OBJECT,
      properties: {
        carbs: { type: Type.NUMBER },
        protein: { type: Type.NUMBER },
        fat: { type: Type.NUMBER },
      },
      required: ["carbs", "protein", "fat"],
    },
    details: {
      type: Type.OBJECT,
      properties: {
        fiber: { type: Type.STRING },
        sugar: { type: Type.STRING },
        sodium: { type: Type.STRING },
      },
      required: ["fiber", "sugar", "sodium"],
    }
  },
  required: ["name", "calories", "macros", "details"],
};

export type ScanMode = 'Scan Food' | 'Nutrition Label' | 'Barcode';

export const identifyFood = async (base64Image: string, mode: ScanMode): Promise<Partial<Meal>> => {
  try {
    let prompt = "";
    let descriptionPrefix = "Identified by AI";

    switch (mode) {
      case 'Barcode':
        prompt = "Identify the product by the barcode in this image. Read the barcode numbers and fetch the nutrition facts. Provide name, calories, macros (carbs, protein, fat in grams), fiber, sugar, and sodium. Return JSON.";
        descriptionPrefix = "Identified by Barcode";
        break;
      case 'Nutrition Label':
        prompt = "Extract exact nutritional data from this nutrition facts label. Find 'Calories', 'Total Carbohydrate', 'Protein', and 'Total Fat'. Also find fiber, sugar, and sodium. Provide the name of the product if possible. Return JSON.";
        descriptionPrefix = "Extracted from Label";
        break;
      case 'Scan Food':
      default:
        prompt = "Identify the food in this image. Estimate name, calories, macros (carbs, protein, fat in grams), fiber, sugar, and sodium based on visual cues. Return JSON.";
        descriptionPrefix = "Identified by AI";
        break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: NUTRITION_SCHEMA,
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      name: result.name || (mode === 'Scan Food' ? 'Unknown Dish' : 'Unknown Product'),
      calories: result.calories,
      macros: result.macros,
      details: result.details,
      description: descriptionPrefix
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};

export const analyzeTextMeal = async (description: string): Promise<Partial<Meal>> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the following meal description and extract nutritional information: "${description}". Provide the name, estimated calories, macros (carbs, protein, fat in grams), and other details like fiber, sugar, and sodium. Return the result in a clean JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: NUTRITION_SCHEMA,
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      name: result.name,
      calories: result.calories,
      macros: result.macros,
      details: result.details,
      description: `Analyzed from text: "${description}"`
    };
  } catch (error) {
    console.error("Gemini Text Analysis Error:", error);
    throw error;
  }
};
