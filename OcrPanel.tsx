import React, { useState, useRef, useEffect } from "react";
import { 
  ScanLine, 
  Upload, 
  Camera, 
  X, 
  Languages, 
  Sparkles, 
  CheckCircle, 
  FileText, 
  AlertTriangle, 
  ArrowRight,
  RefreshCw,
  Copy
} from "lucide-react";
import { ocrService } from "../services/ocrService";
import { geminiService } from "../services/geminiService";
import { firebaseServices } from "../services/firebase";
import { UserProfile, OcrHistory } from "../types";

interface OcrPanelProps {
  currentUser: UserProfile | null;
  onSendToWorkspace: (text: string) => void;
  onLogHistory: (item: OcrHistory) => void;
}

export default function OcrPanel({ currentUser, onSendToWorkspace, onLogHistory }: OcrPanelProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [language, setLanguage] = useState<"eng" | "hin" | "both">("eng");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [confidence, setConfidence] = useState<number | null>(null);
  const [usedGemini, setUsedGemini] = useState(false);
  
  // Camera state
  const [useCamera, setUseCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Cleanup video stream on unmount
    return () => {
      stopCamera();
    };
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      loadImage(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadImage(file);
    }
  };

  const loadImage = (file: File) => {
    stopCamera();
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageSrc(event.target.result as string);
        setExtractedText("");
        setConfidence(null);
        setUsedGemini(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setCameraError("");
    setUseCamera(true);
    setImageSrc(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setCameraError("Camera access denied or unsupported. Please upload an image instead.");
      setUseCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUseCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
        setImageSrc(dataUrl);
        stopCamera();
      }
    }
  };

  const triggerOcr = async () => {
    if (!imageSrc) return;
    setLoading(true);
    setProgress(0);
    setProgressStage("Pre-processing pixels...");

    // Update dynamic loading labels for higher fidelity
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev < 20) {
          setProgressStage("Aligning scan bounds...");
          return prev + 1;
        } else if (prev < 45) {
          setProgressStage("Initializing Tesseract Engine...");
          return prev + 2;
        } else if (prev < 80) {
          setProgressStage("Running bilingual OCR pass...");
          return prev + 1;
        } else if (prev < 95) {
          setProgressStage("Refining text alignment...");
          return prev + 0.5;
        }
        return prev;
      });
    }, 150);

    try {
      const result = await ocrService.runOcr(imageSrc, language, (percent) => {
        if (percent > progress) {
          setProgress(percent);
          if (percent === 100) {
            setProgressStage("Finalizing extraction...");
          }
        }
      });

      clearInterval(timer);
      setProgress(100);
      setProgressStage("OCR completed successfully!");
      setExtractedText(result.text);
      setConfidence(result.confidence);
      setUsedGemini(result.usedGemini);

      // Save item to DB
      const historyItem: OcrHistory = {
        id: `ocr-${Date.now()}`,
        userId: currentUser?.uid || null,
        fileName: "CameraScan_Capture.jpg",
        fileSize: Math.round(imageSrc.length * 0.75),
        extractedText: result.text,
        confidence: result.confidence,
        timestamp: new Date().toISOString(),
        language,
        usedGemini: result.usedGemini
      };

      await firebaseServices.saveOcrHistory(historyItem);
      onLogHistory(historyItem);

    } catch (err: any) {
      clearInterval(timer);
      setProgressStage("Failed during parsing.");
      setExtractedText(`OCR Error: ${err.message}. Try high-contrast text or type manually.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="ocr-panel-wrapper">
      
      {/* Intro section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">AI Intelligent OCR</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Convert image text to flawless editable notes using Tesseract + Gemini formatting.
          </p>
        </div>
        
        {/* Languages Selection */}
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" id="language-toggle">
          <button
            onClick={() => setLanguage("eng")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              language === "eng" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-500 dark:text-slate-400"
            }`}
            id="lang-eng"
          >
            <Languages size={12} />
            English
          </button>
          <button
            onClick={() => setLanguage("hin")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              language === "hin" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-500 dark:text-slate-400"
            }`}
            id="lang-hin"
          >
            हिंदी
          </button>
          <button
            onClick={() => setLanguage("both")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              language === "both" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-500 dark:text-slate-400"
            }`}
            id="lang-both"
          >
            Bilingual
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12" id="ocr-grid">
        
        {/* Upload & Scanner Block */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Input Capture Source</h3>
            
            {/* Live Camera View */}
            {useCamera ? (
              <div className="relative overflow-hidden rounded-2xl bg-black aspect-video flex items-center justify-center">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="h-full w-full object-cover" 
                />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                  <button
                    onClick={capturePhoto}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg active:scale-90 transition-all hover:bg-slate-100"
                    title="Capture image"
                  >
                    <Camera size={24} />
                  </button>
                  <button
                    onClick={stopCamera}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg active:scale-90 transition-all hover:bg-rose-600"
                    title="Cancel camera"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
            ) : imageSrc ? (
              /* Selected Image Preview */
              <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 aspect-video flex items-center justify-center group">
                <img 
                  src={imageSrc} 
                  alt="Scan preview" 
                  className="h-full w-full object-contain" 
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={() => setImageSrc(null)}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              /* Drag & Drop Upload Zone */
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex aspect-video cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 text-center hover:border-violet-500 hover:bg-violet-50/10 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-violet-400 transition-all"
                id="drop-zone"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  className="hidden"
                />
                <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-850 group-hover:scale-110 group-hover:bg-violet-100 dark:group-hover:bg-violet-950/30 transition-all">
                  <Upload size={24} className="text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400" />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
                  Drag and drop image
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  PNG, JPG, WEBP formats supported up to 10MB
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-violet-700"
                >
                  Browse Files
                </button>
              </div>
            )}

            {cameraError && (
              <p className="mt-2 text-xs font-semibold text-rose-500">{cameraError}</p>
            )}

            {/* Quick Actions Panel */}
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={startCamera}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850 disabled:opacity-50"
                id="trigger-camera-btn"
              >
                <Camera size={14} />
                Camera Capture
              </button>

              <button
                type="button"
                onClick={triggerOcr}
                disabled={loading || !imageSrc}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-slate-850 dark:bg-violet-600 dark:hover:bg-violet-700 disabled:opacity-40"
                id="run-ocr-btn"
              >
                <ScanLine size={14} />
                {loading ? "Parsing..." : "Extract Text"}
              </button>
            </div>
          </div>

          {/* Loader widget */}
          {loading && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" id="ocr-loader">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-300">{progressStage}</span>
                <span className="text-violet-600 dark:text-violet-400">{Math.round(progress)}%</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* OCR Result View Panel */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex-1 rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-violet-600" />
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Extracted Results</h3>
              </div>
              
              {/* Confidence badge */}
              {confidence !== null && (
                <div className="flex items-center gap-1.5">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    confidence >= 80 
                      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400" 
                      : confidence >= 60 
                        ? "bg-amber-50 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400" 
                        : "bg-rose-50 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400"
                  }`}>
                    {confidence >= 80 ? <CheckCircle size={10} /> : <AlertTriangle size={10} />}
                    {confidence}% Confidence
                  </span>
                  
                  {usedGemini && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-950/20 dark:text-indigo-400 animate-pulse">
                      <Sparkles size={10} className="fill-indigo-500" />
                      Gemini Enhanced
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Editable results text box */}
            <div className="flex-1 mt-4 flex flex-col">
              <textarea
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                placeholder="The scanned text contents will appear here. You can manually edit the paragraphs or use our smart assistant to refine syntax."
                className="flex-1 w-full p-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-slate-800 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-200 dark:focus:border-violet-400 dark:focus:bg-slate-900 resize-none font-sans text-sm line-height-relaxed min-h-[250px]"
                id="ocr-text-editor"
              />
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!extractedText}
                  onClick={() => {
                    navigator.clipboard.writeText(extractedText);
                    alert("Text copied to clipboard!");
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 dark:hover:text-slate-200 transition-colors"
                  title="Copy to clipboard"
                  id="ocr-copy-btn"
                >
                  <Copy size={16} />
                </button>
                <button
                  type="button"
                  disabled={!extractedText}
                  onClick={async () => {
                    if (!extractedText) return;
                    setLoading(true);
                    setProgressStage("Enhacing grammar via Gemini AI...");
                    try {
                      const res = await geminiService.enhanceOcrText(extractedText);
                      setExtractedText(res);
                      setUsedGemini(true);
                    } catch (e: any) {
                      alert(e.message);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850"
                  id="ocr-gemini-optimize"
                >
                  <Sparkles size={12} className="text-violet-500" />
                  Gemini Optimize
                </button>
              </div>

              <button
                type="button"
                disabled={!extractedText}
                onClick={() => {
                  onSendToWorkspace(extractedText);
                  // Auto redirect back to workspace
                  alert("Text loaded into handwriting workspace successfully!");
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-violet-700 disabled:opacity-40"
                id="send-to-workspace-btn"
              >
                Send to Workspace
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
