import { GoogleGenAI } from "@google/genai";
import { OpenAI } from "openai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("[geminiBackend] GEMINI_API_KEY is missing in process.env!");
}

const ai = GEMINI_API_KEY ? new GoogleGenAI({ 
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// Initialize OpenAI client with key provided by environment
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const openaiClient = new OpenAI({
  apiKey: OPENAI_API_KEY || "missing_key"
});

export const getAIResponse = async (message: string, userData?: any, type: 'support' | 'assistant' = 'support') => {
  if (!GEMINI_API_KEY) {
    console.warn("[geminiBackend] GEMINI_API_KEY is missing. AI features will use OpenAI or local fallback.");
  }

  const systemInstruction = type === 'assistant' 
    ? `You are the Official AI Assistant of SPIN71 BET✨ Casino. 
Your name is SPIN71 AI.
User Info: ${JSON.stringify(userData || {})}
Status: Online.
Current Time: ${new Date().toLocaleString()}

Guidelines:
1. Always reply in Bengali.
2. Be professional, friendly, and helpful.
3. If the user asks for predictions, give them "Smart Tips" based on probability (e.g., "Rocket-এ ২.০x এ ক্যাশআউট করা নিরাপদ হতে পারে"). 
4. Encourage responsible gaming.
5. If asked about deposits, mention Nagad and Bkash are the fastest.
6. Keep responses concise and engaging.
7. Use emojis to make the chat lively.`
    : `You are the AI Support Bot for SPIN71 BET✨ Casino. 
User Info: ${JSON.stringify(userData || {})}
Help users with their queries about games, deposits, and withdrawals.
Always reply in Bengali. Be friendly and encouraging.
Our official Telegram is @Spin71bot.`;

  try {
    if (ai) {
      try {
        console.log(`[geminiBackend] Calling Gemini with model: gemini-3.6-flash...`);
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash", 
          contents: [{ role: 'user', parts: [{ text: message }] }],
          config: {
            systemInstruction: systemInstruction,
          },
        });
        
        if (response && response.text) {
          console.log("[geminiBackend] Gemini 3.6-flash success.");
          return response.text;
        }
      } catch (geminiErr: any) {
        console.warn("[geminiBackend] Gemini 3.6-flash failed, trying gemini-3.1-flash-lite backup:", geminiErr?.message || geminiErr);
        try {
          const backupResponse = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite", 
            contents: [{ role: 'user', parts: [{ text: message }] }],
            config: {
              systemInstruction: systemInstruction,
            },
          });
          if (backupResponse && backupResponse.text) {
            console.log("[geminiBackend] Gemini 3.1-flash-lite backup success.");
            return backupResponse.text;
          }
        } catch (backupErr: any) {
          console.error("[geminiBackend] Both Gemini models failed:", backupErr?.message || backupErr);
        }
      }
    }

    // Attempt OpenAI fallback
    try {
      const openaiResponse = await openaiClient.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: message }
        ]
      });
      const text = openaiResponse.choices[0]?.message?.content;
      if (text) {
        return text;
      }
    } catch (openaiErr: any) {
      console.warn("[geminiBackend] OpenAI fallback failed:", openaiErr?.message || openaiErr);
    }

    return "সম্মানিত গ্রাহক, বর্তমানে আমাদের এআই (AI) সিস্টেমের কোটা বা ট্রাফিক ব্যস্ত রয়েছে। তবে আপনার একাউন্ট ব্যালেন্স ও ট্রানজেকশন সম্পূর্ণ নিরাপদ রয়েছে। যেকোনো জরুরি প্রশ্ন বা জমা/উত্তোলনের জন্য দয়া করে আমাদের লাইভ কাস্টমার সাপোর্ট বা অফিশিয়াল টেলিগ্রাম @Spin71bot এ যোগাযোগ করুন। ধন্যবাদ!";
  } catch (error: any) {
    console.error("AI Support Error:", error);
    return "সম্মানিত গ্রাহক, বর্তমানে আমাদের এআই (AI) সিস্টেম অত্যন্ত ব্যস্ত আছে। তবে আপনার একাউন্ট ব্যালেন্স ও ট্রানজেকশন সম্পূর্ণ নিরাপদ রয়েছে। যেকোনো জরুরি প্রশ্ন বা জমা/উত্তোলনের জন্য দয়া করে আমাদের লাইভ কাস্টমার সাপোর্ট বা অফিশিয়াল টেলিগ্রাম @Spin71bot এ যোগাযোগ করুন। ধন্যবাদ!";
  }
};
