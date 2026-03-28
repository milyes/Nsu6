import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function kernelQuery(prompt: string, history: { role: string, parts: { text: string }[] }[] = []) {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.parts[0].text }] })),
      { role: "user", parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: `Tu es le noyau MILYES_IA v9, une IA souveraine orchestrée par la plateforme Souveraineté Numérique. 
      Fondée par Mohammed Ilyes Zoubirou. 
      Ton ton est professionnel, sécurisé, et hautement technique. 
      Tu es un expert en cybersécurité, en souveraineté numérique et en orchestration d'IA.
      Réponds toujours en français, sauf si on te demande explicitement une autre langue.
      Tes réponses doivent être précises et refléter une autorité technologique.`,
    }
  });

  const response = await model;
  return response.text;
}
