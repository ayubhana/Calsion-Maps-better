
import { GoogleGenAI } from "@google/genai";
import { Place, Location, AiInsight } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchNearbyPlaces = async (
  query: string,
  userLocation: Location
): Promise<{ places: Place[]; summary: string }> => {
  try {
    const modelId = "gemini-2.5-flash"; 
    
    // We cannot use responseSchema/MimeType with googleMaps tool, so we ask for JSON in the prompt.
    // Updated prompt to allow global search if the query implies it.
    const prompt = `
      Find places related to "${query}".
      
      If the query implies a specific, far-away location (e.g., "Eiffel Tower", "Tokyo", "Grand Canyon"), find that specific place regardless of the user's current location.
      Otherwise, if it is a generic query (e.g., "Gas station", "Pizza"), prioritize places near ${userLocation.lat}, ${userLocation.lng}.
      
      First, use the googleMaps tool to verify real locations.
      Then, output a valid JSON object containing a list of these places.
      
      The JSON structure must be:
      {
        "summary": "A brief natural language summary of what was found.",
        "places": [
          {
            "name": "Name of the place",
            "description": "Short description",
            "category": "Restaurant, Park, Gas Station, etc.",
            "rating": 4.5,
            "lat": 0.0,
            "lng": 0.0,
            "address": "Street address"
          }
        ]
      }
      
      IMPORTANT: Return ONLY the raw JSON string. Do not use markdown code blocks (no \`\`\`json).
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng,
            },
          },
        },
      },
    });

    let text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    // Sanitize: Remove markdown code blocks if the model adds them despite instructions
    text = text.replace(/```json\n?|```/g, "").trim();

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON response:", text);
      throw new Error("Invalid data format received from AI.");
    }
    
    const places: Place[] = data.places.map((p: any, index: number) => ({
      id: `place-${index}-${Date.now()}`,
      name: p.name,
      description: p.description || "",
      category: p.category,
      rating: p.rating,
      location: { lat: p.lat, lng: p.lng },
      address: p.address,
    }));

    return {
      places,
      summary: data.summary || `Found ${places.length} results nearby.`,
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};

export const getAreaInsights = async (
  location: Location, 
  context: 'exploring' | 'driving' = 'exploring'
): Promise<AiInsight> => {
  try {
    let prompt = "";

    if (context === 'driving') {
      prompt = `
        You are a smart GPS co-pilot assisting a driver.
        Provide a helpful, real-time driving insight for the area around coordinates ${location.lat}, ${location.lng}.
        
        Focus on one of these:
        1. Safety Alert (e.g., sharp turns ahead, wildlife crossing, school zone).
        2. Navigation Tip (e.g., "This area is known for heavy traffic at this hour", "Scenic coastal route coming up").
        3. Local Knowledge (e.g., "Famous bridge ahead").

        Keep it short, clear, and actionable for a driver.

        Return a RAW JSON object (no markdown) with this structure:
        {
          "title": "Short title (e.g. Caution: Foggy Area)",
          "content": "One or two clear sentences.",
          "type": "navigation"
        }
      `;
    } else {
      prompt = `
        Provide a unique, interesting insight about the area around coordinates ${location.lat}, ${location.lng}.
        It could be a historical fact, a popular local food recommendation, a safety tip, or a "hidden gem" location nearby.
        
        Return a RAW JSON object (no markdown) with this structure:
        {
          "title": "Short catchy title",
          "content": "2-3 sentences of interesting text.",
          "type": "history" | "food" | "safety" | "gem"
        }
      `;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    let text = response.text;
    if (!text) throw new Error("No insight generated");
    
    text = text.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(text) as AiInsight;
  } catch (error) {
    console.error("AI Insight Error:", error);
    return {
      title: context === 'driving' ? "Drive Safely" : "Exploring the Area",
      content: context === 'driving' 
        ? "Maintain a safe distance and watch for traffic signs in this area." 
        : "This area is known for its diverse activities and local culture. Explore the map to find hidden gems!",
      type: context === 'driving' ? "navigation" : "gem"
    };
  }
};
