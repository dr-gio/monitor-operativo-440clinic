
import { GoogleGenAI, Type } from "@google/genai";
import { Appointment, Professional, Resource, DailyAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDailySchedule = async (
  appointments: Appointment[],
  professionals: Professional[],
  resources: Resource[]
): Promise<DailyAnalysis> => {
  const prompt = `
    Analiza la operativa diaria de la clínica 440CLINIC.
    Recursos disponibles: ${resources.map(r => r.name).join(', ')}.
    Profesionales: ${professionals.map(p => p.name).join(', ')}.
    Agenda de hoy: ${JSON.stringify(appointments)}

    Tu objetivo es:
    1. Identificar conflictos de recursos (dos personas en el mismo box).
    2. Sugerir optimizaciones (huecos libres largos, profesionales sin sala asignada).
    3. Resumen operativo para el equipo.

    Responde exclusivamente en JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Lista de sugerencias para mejorar la eficiencia'
            },
            conflictAlerts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Alertas críticas de solapamiento o falta de recursos'
            },
            summary: {
              type: Type.STRING,
              description: 'Breve resumen motivador y operativo'
            }
          },
          required: ["optimizations", "conflictAlerts", "summary"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Error analyzing schedule:", error);
    return {
      optimizations: ["No se pudieron generar sugerencias en este momento."],
      conflictAlerts: [],
      summary: "Mantén el ritmo operativo estándar."
    };
  }
};
