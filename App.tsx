import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import WorkspacePanel from "./components/WorkspacePanel";
import OcrPanel from "./components/OcrPanel";
import AiChatPanel from "./components/AiChatPanel";
import HistoryPanel from "./components/HistoryPanel";
import AdminPanel from "./components/AdminPanel";
import PremiumBanner from "./components/PremiumBanner";
import { firebaseServices } from "./services/firebase";
import { UserProfile, HandwriteDocument, OcrHistory, AppFeedback } from "./types";
import { Sparkles, Heart, MessageSquare, Star, ArrowUpRight } from "lucide-react";

export default function App() {
  // Global Workspace Theme state
  const [darkMode, setDarkMode] = useState(true);
  
  // Auth states (defaults to Admin for quick telemetry inspection out-of-the-box!)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState("workspace");
  
  // Inter-panel text synchronization pipes
  const [initialWorkspaceText, setInitialWorkspaceText] = useState("");
  const [activeDocContextText, setActiveDocContextText] = useState("");
  const [documentToLoad, setDocumentToLoad] = useState<HandwriteDocument | null>(null);
  
  // Incremented to force components to refetch databases
  const [historyTrigger, setHistoryTrigger] = useState(0);

  // Feedback input form states
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [feedbackCategory, setFeedbackCategory] = useState<"bug" | "feature" | "general">("general");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  // Load default user profile state on start
  useEffect(() => {
    const user = firebaseServices.getCurrentUser();
    setCurrentUser(user);
  }, []);

  // Theme effect toggle
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  // Receives extracted OCR text and pipes it directly into active workspace preview
  const handleSendOcrToWorkspace = (text: string) => {
    setInitialWorkspaceText(text);
    setActiveTab("workspace");
  };

  // Receives a saved Document item and boots it directly in style configuration panels
  const handleLoadDocToWorkspace = (doc: HandwriteDocument) => {
    setDocumentToLoad(doc);
    setActiveTab("workspace");
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMsg.trim()) return;

    const feed: AppFeedback = {
      id: `feed-user-${Date.now()}`,
      userId: currentUser?.uid || null,
      userName: currentUser?.displayName || "Anonymous Guest",
      userEmail: currentUser?.email || "anonymous@guest.com",
      rating: feedbackRating,
      message: feedbackMsg,
      category: feedbackCategory,
      createdAt: new Date().toISOString(),
      status: "pending"
    };

    await firebaseServices.saveFeedback(feed);
    setFeedbackMsg("");
    setFeedbackSuccess("Thank you! Your feedback has been logged in real-time.");
    setHistoryTrigger(prev => prev + 1);

    setTimeout(() => {
      setFeedbackSuccess("");
    }, 3000);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-all duration-300 dark:bg-[#070b15] dark:text-slate-100" id="main-applet-container">
      
      {/* AURORA ANIMATED GRADIENT BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Soft glowing mesh circles */}
        <div className="animate-aurora absolute -left-20 top-10 h-[450px] w-[450px] rounded-full bg-violet-500/10 blur-[130px] dark:bg-violet-600/10" />
        <div className="animate-aurora absolute right-10 top-40 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[120px] dark:bg-indigo-600/10" style={{ animationDelay: "-3s" }} />
        <div className="animate-aurora absolute bottom-20 left-1/3 h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[140px] dark:bg-emerald-600/5" style={{ animationDelay: "-6s" }} />
      </div>

      <div className="relative z-10 flex flex-col justify-between min-h-screen">
        
        {/* TOP GLASSMORPHIC NAVIGATION */}
        <Navbar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          onOpenAuth={() => setShowAuthModal(true)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* MAIN BODY AREA CONTAINER */}
        <main className="mx-auto w-full max-w-7xl px-4 py-8 flex-1" id="primary-app-layout">
          
          {/* Upgrade Banner for free accounts */}
          <div className="mb-6">
            <PremiumBanner 
              currentUser={currentUser}
              onUpgradeSuccess={(updated) => {
                setCurrentUser(updated);
                setHistoryTrigger(prev => prev + 1);
              }}
            />
          </div>

          {/* DYNAMIC TAB CONTROLLER */}
          <div className="transition-opacity duration-300">
            {activeTab === "workspace" && (
              <WorkspacePanel 
                currentUser={currentUser}
                initialText={initialWorkspaceText}
                onTextUpdated={(text) => {
                  setActiveDocContextText(text);
                  setInitialWorkspaceText(""); // flush pipe
                }}
                documentToLoad={documentToLoad}
              />
            )}

            {activeTab === "ocr" && (
              <OcrPanel 
                currentUser={currentUser}
                onSendToWorkspace={handleSendOcrToWorkspace}
                onLogHistory={() => setHistoryTrigger(prev => prev + 1)}
              />
            )}

            {activeTab === "assistant" && (
              <AiChatPanel 
                currentUser={currentUser}
                activeDocText={activeDocContextText}
                onUpdateDocText={(newText) => {
                  setInitialWorkspaceText(newText);
                }}
              />
            )}

            {activeTab === "history" && (
              <HistoryPanel 
                userId={currentUser?.uid || null}
                onLoadDocument={handleLoadDocToWorkspace}
                onLoadOcrText={handleSendOcrToWorkspace}
                historyTrigger={historyTrigger}
              />
            )}

            {activeTab === "admin" && (
              <AdminPanel 
                currentUser={currentUser}
                onRefreshUser={(updated) => {
                  setCurrentUser(updated);
                }}
              />
            )}
          </div>
        </main>

        {/* HIGH-STYLE FOOTER MODULE WITH COMPANION FEEDBACK BOX */}
        <footer className="border-t border-slate-200 bg-white/40 py-10 backdrop-blur-md dark:border-slate-800/40 dark:bg-slate-950/40" id="global-footer">
          <div className="mx-auto w-full max-w-7xl px-4 grid gap-8 md:grid-cols-12 items-start">
            
            {/* Branding Column */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 text-white">
                  <Sparkles size={16} />
                </div>
                <span className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-white">
                  HandWrite AI Pro
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                The ultimate AI-powered handwriting replication suite. Blends primary Tesseract OCR parsing with server-side Gemini 2.5 context generators to turn raw text files into exquisite hand-drawn notebooks.
              </p>
              <div className="text-[10px] text-slate-400 font-medium">
                © 2026 HandWrite AI Pro Inc. All rights reserved.
              </div>
            </div>

            {/* Quick Links Column */}
            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Workspace Features</h4>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li><button onClick={() => setActiveTab("workspace")} className="hover:text-violet-500 transition-colors">Realistic Handwriting Styles</button></li>
                <li><button onClick={() => setActiveTab("ocr")} className="hover:text-violet-500 transition-colors">Tesseract Bilingual Scanners</button></li>
                <li><button onClick={() => setActiveTab("assistant")} className="hover:text-violet-500 transition-colors">Gemini Grammar Optimizers</button></li>
                <li><button onClick={() => setActiveTab("history")} className="hover:text-violet-500 transition-colors">Unified Storage Sync</button></li>
              </ul>
            </div>

            {/* Feedback & Ratings Column */}
            <form onSubmit={handleFeedbackSubmit} className="md:col-span-4 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/40" id="footer-feedback-form">
              <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <MessageSquare size={14} className="text-violet-500" />
                Submit Platform Feedback
              </h4>

              {feedbackSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400">
                  {feedbackSuccess}
                </div>
              )}

              {/* Stars row */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400 font-bold mr-1.5">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackRating(star)}
                    className="text-sm transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star 
                      size={14} 
                      className={star <= feedbackRating ? "text-amber-400 fill-amber-400" : "text-slate-200 dark:text-slate-700"} 
                    />
                  </button>
                ))}
              </div>

              {/* Text input */}
              <div className="relative">
                <input
                  type="text"
                  required
                  value={feedbackMsg}
                  onChange={(e) => setFeedbackMsg(e.target.value)}
                  placeholder="Suggestions, bugs, or feature requests..."
                  className="w-full rounded-xl border border-slate-200/60 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  id="feedback-text-input"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg p-1"
                  title="Submit feedback"
                >
                  <ArrowUpRight size={12} />
                </button>
              </div>

              {/* Category tags */}
              <div className="flex gap-1.5" id="feedback-category-tags">
                {(["general", "bug", "feature"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFeedbackCategory(cat)}
                    className={`rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase border transition-all ${
                      feedbackCategory === cat
                        ? "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/35"
                        : "border-slate-200/50 text-slate-400 hover:bg-slate-100 dark:border-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </form>

          </div>
        </footer>

        {/* AUTH MODAL INTERFACE */}
        <AuthModal 
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          currentUser={currentUser}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            setHistoryTrigger(prev => prev + 1);
          }}
          onLogout={() => {
            firebaseServices.logout();
            setCurrentUser(null);
            setHistoryTrigger(prev => prev + 1);
            setActiveTab("workspace");
          }}
        />

      </div>
    </div>
  );
}
