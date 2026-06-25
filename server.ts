import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required but not set.");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      geminiKeyConfigured: !!process.env.GEMINI_API_KEY
    });
  });

  // API Route: Gemini Proxy
  app.post("/api/gemini", async (req, res) => {
    try {
      const { prompt, systemInstruction, image, model } = req.body;
      
      if (!prompt) {
        res.status(400).json({ error: "Prompt is required" });
        return;
      }

      const ai = getAIClient();
      const targetModel = model || "gemini-2.5-flash";

      let contents: any[] = [];

      // If an inline image is provided, parse it
      if (image && typeof image === "string" && image.startsWith("data:")) {
        const parts = image.split(",");
        const mimeType = parts[0].split(";")[0].split(":")[1];
        const data = parts[1];
        contents.push({
          inlineData: {
            mimeType,
            data
          }
        });
      }

      contents.push(prompt);

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: contents,
        config: systemInstruction ? { systemInstruction } : undefined
      });

      res.json({
        text: response.text || ""
      });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({
        error: error.message || "An error occurred during Gemini API generation"
      });
    }
  });

  // Vite middleware setup for development, or static hosting for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
