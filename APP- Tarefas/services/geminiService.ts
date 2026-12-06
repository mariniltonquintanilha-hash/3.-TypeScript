
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Habit, WeeklyGoal, AIInsight } from "../types";

export const getProductivityInsight = async (
  tasks: Task[],
  habits: Habit[],
  goals: WeeklyGoal[]
): Promise<AIInsight> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `Analise os dados de produtividade abaixo e forneça insights construtivos em português.
  Tarefas: ${JSON.stringify(tasks)}
  Hábitos: ${JSON.stringify(habits)}
  Metas Semanais: ${JSON.stringify(goals)}
  
  Foque em:
  1. Resumo do desempenho atual.
  2. 3 Sugestões acionáveis para melhorar o foco ou a rotina.
  3. Uma pontuação de produtividade estimada de 0 a 100.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            productivityScore: { type: Type.NUMBER }
          },
          required: ['summary', 'suggestions', 'productivityScore']
        }
      }
    });

    return JSON.parse(response.text.trim()) as AIInsight;
  } catch (error) {
    console.error("Erro ao obter insights da IA:", error);
    return {
      summary: "Não foi possível gerar um resumo no momento. Continue focado!",
      suggestions: ["Mantenha sua lista de tarefas atualizada.", "Tente a técnica Pomodoro.", "Revise suas metas diariamente."],
      productivityScore: 50
    };
  }
};
