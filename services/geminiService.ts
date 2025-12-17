
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a sketch-style image of furniture or a pet.
 */
export const generateSketchAsset = async (prompt: string, type: string): Promise<string> => {
  const enhancedPrompt = `
    A simple, minimalist black and white line art sketch of a ${prompt}.
    White background. Thick black outlines. No shading, no gray.
    Viewpoint: Isometric or slightly top-down 45 degree angle suitable for a 2D floorplan.
    ${type === 'pet' ? 'The pet should be standing or walking.' : 'The furniture should be isolated.'}
    Do not add text or labels.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: enhancedPrompt }
        ]
      },
      config: {
        // We handle the image extraction manually from the response parts
      }
    });

    // Extract image from response
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image generated");
  } catch (error) {
    console.error("Gemini generation failed:", error);
    throw error;
  }
};
