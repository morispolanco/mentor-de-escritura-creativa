
import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from '../types';
import { MessageSender } from '../types';
import { MENTOR_SYSTEM_INSTRUCTION } from '../constants';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = ai.models;

export const getMentorResponse = async (chatHistory: ChatMessage[], newUserMessage: string): Promise<string> => {
  try {
    // Gemini works with roles: 'user' and 'model'. We map our roles to these.
    const historyForApi = chatHistory.map(message => ({
      role: message.sender === MessageSender.USER ? 'user' : 'model',
      parts: [{ text: message.text }],
    }));

    const response = await model.generateContent({
        model: 'gemini-2.5-flash',
        contents: [...historyForApi, { role: 'user', parts: [{ text: newUserMessage }] }],
        config: {
            systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
            temperature: 0.7,
            topP: 0.9,
            topK: 40,
        },
    });

    return response.text;
  } catch (error) {
    console.error("Error getting response from Gemini:", error);
    return "Lo siento, he encontrado un problema al procesar tu solicitud. Por favor, inténtalo de nuevo más tarde.";
  }
};
