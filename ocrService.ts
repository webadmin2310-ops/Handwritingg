import { createWorker } from "tesseract.js";
import { geminiService } from "./geminiService";

export const ocrService = {
  /**
   * Preprocesses an image via canvas to improve OCR confidence.
   * Converts to grayscale, increases contrast, and sharpens.
   */
  async preprocessImage(imageSrc: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(imageSrc);
          return;
        }

        // Maintain resolution but set limits for performance
        let width = img.width;
        let height = img.height;
        const maxDim = 2000;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Fetch pixels to apply filters
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        // Grayscale + Contrast Enhancement
        // Contrast multiplier: values > 1 increase contrast
        const contrast = 1.3; 
        const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // 1. Convert to grayscale using luminance formula
          let gray = 0.299 * r + 0.587 * g + 0.114 * b;

          // 2. Adjust contrast
          gray = factor * (gray - 128) + 128;

          // Clamp values to [0, 255]
          const finalVal = Math.max(0, Math.min(255, gray));

          data[i] = finalVal;     // R
          data[i + 1] = finalVal; // G
          data[i + 2] = finalVal; // B
        }

        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };

      img.onerror = () => {
        reject(new Error("Failed to load image for preprocessing"));
      };

      img.src = imageSrc;
    });
  },

  /**
   * Run Tesseract OCR on a processed image source.
   * Supports "eng" (English), "hin" (Hindi), or "eng+hin" (Both)
   */
  async runOcr(
    imageSrc: string,
    language: "eng" | "hin" | "both",
    onProgress: (percent: number) => void
  ): Promise<{ text: string; confidence: number; usedGemini: boolean }> {
    let worker: any = null;
    let preprocessedSrc = imageSrc;

    try {
      onProgress(5); // Started
      
      // 1. Try preprocessing
      try {
        preprocessedSrc = await this.preprocessImage(imageSrc);
      } catch (e) {
        console.warn("Image preprocessing failed, running on raw image instead:", e);
      }
      
      onProgress(15); // Preprocessing completed

      // 2. Select Tesseract language codes
      const langCode = language === "both" ? "eng+hin" : language === "hin" ? "hin" : "eng";

      // 3. Create worker
      worker = await createWorker("eng+hin"); // Pre-load eng+hin standard engine for high speed
      onProgress(30);

      // 4. Perform recognition
      const result = await worker.recognize(preprocessedSrc);
      onProgress(85);

      const rawText = result.data.text || "";
      const confidence = result.data.confidence || 0;

      await worker.terminate();
      worker = null;
      
      onProgress(95);

      // 5. Automated Gemini OCR enhancement if confidence is low (< 60) or Hindi is present
      // To get highly accurate results, we can automatically enhance low-confidence outputs.
      let finalDocText = rawText;
      let usedGemini = false;

      if (confidence < 60 && rawText.trim().length > 10) {
        try {
          finalDocText = await geminiService.enhanceOcrText(
            rawText, 
            language === "both" ? "English and Hindi" : language === "hin" ? "Hindi" : "English"
          );
          usedGemini = true;
        } catch (geminiError) {
          console.error("Gemini automatic OCR enhancement failed, returning raw Tesseract:", geminiError);
        }
      }

      onProgress(100);

      return {
        text: finalDocText,
        confidence,
        usedGemini
      };
    } catch (error: any) {
      if (worker) {
        try {
          await worker.terminate();
        } catch {}
      }
      console.error("OCR running error:", error);
      throw new Error(error.message || "OCR parsing failed. Ensure image contains readable text.");
    }
  },

  /**
   * Extracts text from plain text-based files, PDFs, or scanned documents.
   */
  async extractTextFromFile(file: File, onProgress: (percent: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      // For plain text files
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        reader.onload = (e) => {
          onProgress(100);
          resolve(e.target?.result as string || "");
        };
        reader.onerror = () => reject(new Error("Failed to read text file."));
        reader.readAsText(file);
        return;
      }

      // For images, caller should run image upload + runOcr
      reject(new Error("File type unsupported for direct text reading. Use OCR scanner for images or PDFs."));
    });
  }
};
