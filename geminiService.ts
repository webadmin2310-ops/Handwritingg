import { ChatMessage } from "../types";

/**
 * Service to interact with our backend Express Gemini proxy API.
 * Keeps keys hidden from client-side bundle and complies with server-side proxying rules.
 */
export const geminiService = {
  /**
   * Helper to fetch from our server-side Express Gemini endpoint.
   */
  async callGeminiProxy(
    prompt: string,
    systemInstruction?: string,
    image?: string
  ): Promise<string> {
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          systemInstruction,
          image,
          model: "gemini-2.5-flash"
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status} failed`);
      }

      const data = await response.json();
      return data.text || "";
    } catch (error: any) {
      console.error("Gemini Proxy fetch error:", error);
      throw new Error(error.message || "Unable to reach Gemini AI service. Check server logs.");
    }
  },

  /**
   * Cleans and enhances noisy OCR results, correcting character mixups, recovering paragraph structure, 
   * and fixing grammar. Great for Tesseract cleanups.
   */
  async enhanceOcrText(rawText: string, language: string = "english"): Promise<string> {
    const systemInstruction = 
      "You are an expert OCR Correction Engine for handwriting conversion. " +
      "Your goal is to take noisy OCR text and output a pristine, naturally formatted version. " +
      "1. Fix typos, obvious character errors (e.g. '1' instead of 'l', '0' instead of 'o'), spelling, and grammar. " +
      "2. Correct split words and restore natural paragraph layout. " +
      "3. Preserve the original language and technical terms. " +
      "4. Do NOT add any extra commentary or wrap output in code blocks; return ONLY the clean corrected text.";

    const prompt = `Please correct and format the following raw OCR text extracted from a ${language} document:\n\n${rawText}`;
    return this.callGeminiProxy(prompt, systemInstruction);
  },

  /**
   * Corrects grammar and punctuation while keeping the structure intact.
   */
  async correctGrammar(text: string): Promise<string> {
    const systemInstruction = 
      "You are a professional editor. Correct grammar, syntax, spelling, and punctuation errors. " +
      "Maintain the user's core message, layout, and paragraphs. Return ONLY the edited text without explanations.";
    
    return this.callGeminiProxy(`Correct grammar for:\n\n${text}`, systemInstruction);
  },

  /**
   * Translates the notes into a target language.
   */
  async translateText(text: string, targetLanguage: string): Promise<string> {
    const systemInstruction = 
      `You are a bilingual translator. Translate the given text accurately into ${targetLanguage}. ` +
      "Preserve paragraph breaks and layout structure. Return ONLY the translated text.";
    
    return this.callGeminiProxy(`Translate this to ${targetLanguage}:\n\n${text}`, systemInstruction);
  },

  /**
   * Summarizes the text into clean, structured notes.
   */
  async summarizeText(text: string): Promise<string> {
    const systemInstruction = 
      "You are an expert study assistant. Summarize the provided document into highly readable, bulleted study notes. " +
      "Use clear headings, bold core concepts, and brief bullet points. Keep it professional and educational.";
    
    return this.callGeminiProxy(`Summarize this text:\n\n${text}`, systemInstruction);
  },

  /**
   * Rewrites notes with a customized style/tone.
   */
  async rewriteText(text: string, tone: "professional" | "academic" | "casual" | "concise"): Promise<string> {
    const systemInstruction = 
      `You are a copywriter. Rewrite the following text to have a highly ${tone} tone. ` +
      "Maintain the original meaning but match the requested style perfectly. Return ONLY the rewritten text.";
    
    return this.callGeminiProxy(`Rewrite the following in a ${tone} tone:\n\n${text}`, systemInstruction);
  },

  /**
   * AI handwriting assistant chat bot to help draft assignments or explain things.
   */
  async chatWithAi(
    history: ChatMessage[],
    documentContext: string,
    userMessage: string
  ): Promise<string> {
    const systemInstruction = 
      "You are 'HandWrite AI Assistant', a premium helper designed to compose essays, solve homework, write study summaries, or refine draft notes " +
      "for the user. This text will eventually be converted to handwriting. " +
      "Keep answers concise, beautifully structured, and ready to copy-paste. " +
      "You have access to the user's active document notes below as context:\n" +
      `--- ACTIVE DOCUMENT CONTEXT ---\n${documentContext}\n--------------------------------`;

    // Construct prompt with simple history
    let prompt = "";
    if (history.length > 0) {
      prompt += "Conversation history:\n";
      history.slice(-6).forEach(msg => {
        prompt += `${msg.sender === "user" ? "User" : "Assistant"}: ${msg.text}\n`;
      });
    }
    prompt += `User: ${userMessage}\nAssistant:`;

    return this.callGeminiProxy(prompt, systemInstruction);
  }
};
