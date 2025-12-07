import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// Ensure API key is available in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDestinationInfo = async (destination: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Give me a very short, fun, 1-sentence fact or tip about visiting ${destination}. Keep it under 30 words. Tone: Friendly and helpful.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Enjoy your ride to " + destination + "!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Head to ${destination} in style!`;
  }
};

export const generateDriverChat = async (driverName: string, topic: string): Promise<string> => {
    try {
        const model = 'gemini-2.5-flash';
        const prompt = `You are a friendly ride-share driver named ${driverName}. Reply to the passenger's question: "${topic}". Keep it short (max 1 sentence), casual, and polite.`;
        
        const response = await ai.models.generateContent({
            model,
            contents: prompt
        });
        
        return response.text || "I'm focused on the road, but I'm listening!";
    } catch (error) {
        return "Sorry, I didn't catch that.";
    }
};

export const generateRideReceipt = async (driverName: string, carModel: string): Promise<string> => {
  try {
      const model = 'gemini-2.5-flash';
      const prompt = `Write a warm, short (max 15 words) thank you note for a ride receipt. 
      Driver: ${driverName}, Car: ${carModel}. 
      Tone: Professional but warm.`;
      
      const response = await ai.models.generateContent({
          model,
          contents: prompt
      });
      
      return response.text || "Thank you for riding with RideGenie!";
  } catch (error) {
      return "Thank you for choosing RideGenie!";
  }
};