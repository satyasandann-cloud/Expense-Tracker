
import { GoogleGenAI, Type } from "@google/genai";
import { Expense } from "../types";

export const getFinancialInsights = async (expenses: Expense[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const expenseData = expenses.map(e => ({
    category: e.category,
    amount: e.amount,
    currency: e.currency,
    date: e.date,
    note: e.note,
    source: e.source
  }));

  const prompt = `Perform a deep audit of these expenses.
  Identify:
  1. Spending leakage per source (e.g., GPay vs PhonePe).
  2. Potential areas for 10-20% savings.
  
  Provide 3-4 professional and actionable bullet points.
  Data: ${JSON.stringify(expenseData)}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a senior financial controller. Your advice should be data-driven and strategic.",
        thinkingConfig: { thinkingBudget: 4000 },
        temperature: 0.4,
      }
    });
    return response.text || "No insights available.";
  } catch (error) {
    return "Failed to fetch AI insights.";
  }
};

export const parseSmartExpense = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract expense details from: "${text}". 
    Identify if it's a UPI transaction. Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          currency: { type: Type.STRING },
          category: { type: Type.STRING },
          note: { type: Type.STRING },
          source: { type: Type.STRING, description: "e.g., GPay, PhonePe, or Cash" }
        },
        required: ["amount", "currency", "category", "note"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const parseBulkUPI = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Identify and extract ALL transactions from these logs/SMS: "${text}".
    Convert date to YYYY-MM-DD. Identify source app (GPay, PhonePe, Paytm, etc).
    Categories: Food, Travel, Rent, Utilities, Entertainment, Health, Shopping, Other.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            currency: { type: Type.STRING },
            date: { type: Type.STRING },
            category: { type: Type.STRING },
            note: { type: Type.STRING },
            source: { type: Type.STRING }
          },
          required: ["amount", "currency", "date", "category", "note", "source"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const analyzeReceipt = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const base64Data = base64Image.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
        { text: `Extract expense details. Default INR. Return JSON.` }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          currency: { type: Type.STRING },
          category: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ["amount", "currency", "category", "note"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const getExchangeRates = async (baseCurrency: string, targetCurrencies: string[]) => {
  const uniqueTargets = targetCurrencies.filter(c => c !== baseCurrency && c !== '');
  if (uniqueTargets.length === 0) return {};
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const prompt = `Rates from ${baseCurrency} to: ${uniqueTargets.join(', ')}. JSON mapping.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return {};
  }
};
