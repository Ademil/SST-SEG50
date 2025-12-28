
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const API_KEY = process.env.API_KEY || '';

export const analyzeSafetyImage = async (base64Image: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `
    Aja como um Engenheiro de Segurança do Trabalho Sênior. 
    Analise a imagem em anexo de um trabalhador em um canteiro de obras e gere um laudo de inspeção técnica seguindo rigorosamente as Normas Regulamentadoras (NRs) do Brasil.

    TAREFAS:
    1. Identifique a atividade.
    2. Detecte EPIs (Capacete, Óculos, Luvas, Botinas, Protetor Auricular, Cinto de Segurança, Vestimenta).
    3. Classifique o status de cada EPI.
    4. Avalie o Risco (Baixo, Médio ou Alto).
    5. Liste as NRs aplicáveis (NR-01, NR-06, NR-18, NR-35 etc).
    6. Forneça recomendações e conclusão técnica.

    Responda EXCLUSIVAMENTE em formato JSON seguindo a estrutura fornecida.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image.split(',')[1] || base64Image
          }
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          atividadeIdentificada: { type: Type.STRING },
          episAvaliados: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['Conforme', 'Não conforme', 'Não identificável pela imagem'] },
                observacao: { type: Type.STRING }
              },
              required: ['item', 'status']
            }
          },
          naoConformidadesEncontradas: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          grauDeRisco: { type: Type.STRING, enum: ['Baixo', 'Médio', 'Alto'] },
          embasamentoLegal: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          recomendacoesTecnicas: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          conclusaoTecnica: { type: Type.STRING }
        },
        required: [
          'atividadeIdentificada', 
          'episAvaliados', 
          'naoConformidadesEncontradas', 
          'grauDeRisco', 
          'embasamentoLegal', 
          'recomendacoesTecnicas', 
          'conclusaoTecnica'
        ]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro ao processar resposta do Gemini:", error);
    throw new Error("Falha na análise técnica da imagem.");
  }
};
