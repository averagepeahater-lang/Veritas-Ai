
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { FactCheckResult, VeritasStatus } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';
const TTS_MODEL_NAME = 'gemini-2.5-flash-preview-tts';

export const analyzeText = async (text: string): Promise<FactCheckResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const systemInstruction = `
    You are Veritas AI, a high-precision fact-checking assistant.
    Your objective is to analyze the provided text, extract factual claims, and verify them using Google Search.

    Categorize each claim using Veritas Color Logic:
    - [RED]: Factual Error.
    - [YELLOW]: Unverified / Lacks Context.
    - [PURPLE]: Subjective / Loaded Language.
    - [BLUE]: Citation Needed.

    IMPORTANT: For the "fullCorrectedText" field, perform MINIMAL EDITS. 
    Only change the specific words or phrases that are factually incorrect. 
    Maintain the user's original sentence structure, tone, and voice as much as possible. 
    Do not rewrite the whole article if only one date is wrong.

    Output MUST be a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: `Analyze and provide a minimal-edit corrected version for: "${text}"` }] }],
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 4000 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A summary of accuracy." },
            fullCorrectedText: { type: Type.STRING, description: "Minimal-edit version of the input text with only necessary corrections." },
            claims: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  status: { type: Type.STRING, enum: Object.values(VeritasStatus) },
                  verdict: { type: Type.STRING },
                  evidence: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sources: { type: Type.ARRAY, items: { type: Type.STRING } },
                  suggestion: { type: Type.STRING, description: "A small, targeted correction for just this claim." }
                },
                required: ["claim", "status", "verdict", "evidence", "sources", "suggestion"]
              }
            }
          },
          required: ["summary", "claims", "fullCorrectedText"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Veritas AI");

    const parsed = JSON.parse(resultText);
    
    const searchUrls: string[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri) searchUrls.push(chunk.web.uri);
      });
    }

    return {
      claims: parsed.claims || [],
      summary: parsed.summary || "",
      fullCorrectedText: parsed.fullCorrectedText || "",
      searchUrls: Array.from(new Set(searchUrls))
    };
  } catch (error) {
    console.error("Fact-check error:", error);
    throw error;
  }
};

/**
 * Text-to-Speech service using Gemini TTS
 */
export const speakText = async (text: string): Promise<void> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  try {
    const response = await ai.models.generateContent({
      model: TTS_MODEL_NAME,
      contents: [{ parts: [{ text: `Read this summary clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data returned from TTS API");
    }

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};

// Helper for Base64 decoding
function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper for raw PCM decoding
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
