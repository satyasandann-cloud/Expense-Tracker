
import { GoogleGenAI, Type } from "@google/genai";
import { Expense } from "../types";

export const getFinancialInsights = async (expenses: Expense[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const expenseData = expenses.map(e => ({
    category: e.category,
    amount: e.amount,
    currency: e.currency,
    date: e.date,
    note: e.note
  }));

  const prompt = `Perform a deep audit of these expenses. Note that there may be multiple currencies.
  Identify:
  1. Hidden spending patterns.
  2. Potential areas for 10-20% savings.
  3. Observations on cross-currency spending if applicable.
  
  Provide 3-4 highly professional and actionable bullet points.
  
  Data: ${JSON.stringify(expenseData)}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a senior financial controller and personal wealth advisor. Your advice should be data-driven, strategic, and concise.",
        thinkingConfig: { thinkingBudget: 4000 },
        temperature: 0.4,
      }
    });
    return response.text || "No insights available at the moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to fetch AI insights. Please try again later.";
  }
};

export const parseSmartExpense = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract expense details from this text: "${text}". 
    Return as JSON. Detect the currency (3-letter ISO code like USD, EUR, GBP, JPY, etc.). If not specified, default to USD.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          currency: { type: Type.STRING, description: "3-letter ISO currency code" },
          category: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ["amount", "currency", "category", "note"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeReceipt = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const base64Data = base64Image.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data,
          },
        },
        {
          text: `Extract the total amount, currency (ISO code), category, and a short note from this receipt image. 
          Categories: Food, Travel, Rent, Utilities, Entertainment, Health, Shopping, Other.
          Detect any currency (USD, EUR, GBP, etc.). Return ONLY JSON.`
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          currency: { type: Type.STRING, description: "3-letter ISO currency code" },
          category: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ["amount", "currency", "category", "note"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

/**
 * Fetches real-time exchange rates using Google Search grounding.
 */
export const getExchangeRates = async (baseCurrency: string, targetCurrencies: string[]) => {
  const uniqueTargets = targetCurrencies.filter(c => c !== baseCurrency && c !== '');
  if (uniqueTargets.length === 0) return {};
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  const prompt = `What are the current exchange rates from ${baseCurrency} to these currencies: ${uniqueTargets.join(', ')}? 
  Provide the conversion factor where 1 ${baseCurrency} equals X target currency. 
  Example: if 1 USD = 0.92 EUR, the value for EUR is 0.92. Return clean JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          description: "Currency code to rate mapping",
          properties: uniqueTargets.reduce((acc, curr) => {
            acc[curr] = { type: Type.NUMBER, description: `Rate of 1 ${baseCurrency} to ${curr}` };
            return acc;
          }, {} as any)
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Exchange Rate Error:", error);
    return uniqueTargets.reduce((acc, curr) => ({ ...acc, [curr]: 1 }), {});
  }
};
