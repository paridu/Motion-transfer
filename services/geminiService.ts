import { 
  GoogleGenAI, 
  VideoGenerationReferenceType,
  VideoGenerationReferenceImage,
  Type
} from "@google/genai";
import { FileUpload } from "../types";

// Helper to get client instance
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found in environment");
  return new GoogleGenAI({ apiKey });
};

export const checkApiKey = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForApiKey = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  } else {
    console.error("AI Studio overlay not found");
  }
};

/**
 * Analyzes a motion video to generate a detailed text prompt describing the movement.
 */
export const analyzeMotion = async (video: FileUpload): Promise<string> => {
  const ai = getAiClient();
  
  // Using gemini-2.5-flash for efficient video understanding
  const model = "gemini-2.5-flash";
  
  // Construct the prompt
  const promptText = `
    Analyze this video clip closely. Describe the MAIN character's motion, action, and pose in high detail.
    Focus on the body mechanics, speed, and style of movement (e.g., 'a ballet pirouette', 'a high martial arts kick', 'walking confidently').
    
    Output ONLY a descriptive sentence that can be used as a prompt for a video generator. 
    Do not include intro/outro text.
    Example output: "A character performing a slow, elegant backflip in slow motion."
  `;

  if (!video.base64) throw new Error("Video base64 data missing");
  const base64Data = video.base64.split(',')[1]; // Remove data URL prefix

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: video.mimeType,
            data: base64Data
          }
        },
        { text: promptText }
      ]
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to analyze motion video");
  return text.trim();
};

/**
 * Generates a video using Veo, using the character image as a reference and the motion text as a prompt.
 */
export const generateAnimation = async (
  character: FileUpload, 
  motionPrompt: string,
  onProgress: (status: string) => void
): Promise<string> => {
  const ai = getAiClient();
  
  // Using Veo 3.1 for high quality video generation with reference images
  const model = "veo-3.1-generate-preview";

  if (!character.base64) throw new Error("Character image base64 data missing");
  const charBase64 = character.base64.split(',')[1];

  // Configure reference image (The Character)
  const referenceImagesPayload: VideoGenerationReferenceImage[] = [
    {
      image: {
        imageBytes: charBase64,
        mimeType: character.mimeType,
      },
      referenceType: VideoGenerationReferenceType.ASSET,
    }
  ];

  onProgress("Initializing generation operation...");

  // Start generation
  let operation = await ai.models.generateVideos({
    model,
    prompt: `${motionPrompt}. The character matches the visual style and appearance of the provided reference image. High quality, cinematic lighting.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9', // Standard cinematic
      referenceImages: referenceImagesPayload,
    }
  });

  // Poll for completion
  while (!operation.done) {
    onProgress("Rendering video frames... (this may take a minute)");
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const generatedVideo = operation.response?.generatedVideos?.[0];
  if (!generatedVideo?.video?.uri) {
    throw new Error("Video generation failed or returned no URI");
  }

  // Construct download/playback URL with API Key
  const downloadLink = `${generatedVideo.video.uri}&key=${process.env.API_KEY}`;
  
  // Fetch to ensure we can access it (and maybe blob it if needed, but URL is fine for video tag usually)
  // However, Veo URIs usually need a fetch to get the binary if strictly used, but browser src might work if key is appended.
  // To be safe and avoid CORS/Auth issues in some browsers, let's just return the signed link.
  
  return downloadLink;
};
