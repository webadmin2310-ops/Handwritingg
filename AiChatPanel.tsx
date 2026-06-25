import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  User, 
  ArrowUpRight, 
  Languages, 
  BookOpen, 
  Check, 
  HelpCircle,
  Copy,
  BrainCircuit,
  MessageSquare,
  Sparkle
} from "lucide-react";
import { geminiService } from "../services/geminiService";
import { ChatMessage, UserProfile } from "../types";

interface AiChatPanelProps {
  currentUser: UserProfile | null;
  activeDocText: string;
  onUpdateDocText: (newText: string) => void;
}

export default function AiChatPanel({ currentUser, activeDocText, onUpdateDocText }: AiChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Hello! I am your **HandWrite AI Smart Assistant**. \n\nI am fully connected to your active Workspace. You can ask me to write essays, summarize study guides, or translate paragraphs. \n\nWhat are we drafting today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeQuickCommand, setActiveQuickCommand] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsgText = input;
    setInput("");
    
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: userMsgText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const responseText = await geminiService.chatWithAi(
        messages, 
        activeDocText, 
        userMsgText
      );

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: responseText,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: "ai",
        text: `Error: ${error.message || "I had trouble reaching the AI. Please verify your GEMINI_API_KEY."}`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Quick Action Utilities
  const handleQuickCommand = async (command: "grammar" | "summarize" | "translate" | "rewrite_academic" | "rewrite_casual") => {
    if (!activeDocText.trim()) {
      alert("Please write or scan some notes in the workspace first!");
      return;
    }
    setLoading(true);
    setActiveQuickCommand(command);

    try {
      let result = "";
      let desc = "";

      switch (command) {
        case "grammar":
          desc = "Grammar Optimization Pass";
          result = await geminiService.correctGrammar(activeDocText);
          break;
        case "summarize":
          desc = "Bulleted Study Summary";
          result = await geminiService.summarizeText(activeDocText);
          break;
        case "translate":
          desc = "Bilingual Translation";
          result = await geminiService.translateText(activeDocText, "Hindi (हिंदी)");
          break;
        case "rewrite_academic":
          desc = "Academic Tone Polish";
          result = await geminiService.rewriteText(activeDocText, "academic");
          break;
        case "rewrite_casual":
          desc = "Casual Tone Rewrite";
          result = await geminiService.rewriteText(activeDocText, "casual");
          break;
      }

      onUpdateDocText(result);

      // Log action as assistant bubble
      const notificationMsg: ChatMessage = {
        id: `command-${Date.now()}`,
        sender: "ai",
        text: `✨ **Completed: ${desc}**\n\nI have rewritten your active workspace document and loaded it directly into your live handwriting pages. Check your workspace preview!`,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, notificationMsg]);

    } catch (err: any) {
      alert(err.message || "AI Command failed");
    } finally {
      setLoading(false);
      setActiveQuickCommand(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 h-[calc(100vh-180px)] min-h-[500px]" id="ai-assistant-wrapper">
      
      {/* Sidebar: AI Actions Directory */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 h-full flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
              <Sparkles size={12} />
              AI Studio Helpers
            </span>
            <h3 className="mt-3 text-lg font-bold text-slate-800 dark:text-white">Workspace Direct Actions</h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Trigger instant formatting changes on your active workspace text. These actions automatically rewrite your handwriting paper.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleQuickCommand("grammar")}
                disabled={loading}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-300 bg-slate-50 hover:bg-violet-50/10 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-300 dark:hover:border-violet-500/30 transition-all"
                id="cmd-grammar-btn"
              >
                <span className="flex items-center gap-2">
                  <BrainCircuit size={16} className="text-violet-500" />
                  Correct Grammar & Spun Typos
                </span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </button>

              <button
                onClick={() => handleQuickCommand("summarize")}
                disabled={loading}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-300 bg-slate-50 hover:bg-violet-50/10 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-300 dark:hover:border-violet-500/30 transition-all"
                id="cmd-summarize-btn"
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={16} className="text-emerald-500" />
                  Summarize into Bullet Notes
                </span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </button>

              <button
                onClick={() => handleQuickCommand("translate")}
                disabled={loading}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-300 bg-slate-50 hover:bg-violet-50/10 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-300 dark:hover:border-violet-500/30 transition-all"
                id="cmd-translate-btn"
              >
                <span className="flex items-center gap-2">
                  <Languages size={16} className="text-blue-500" />
                  Translate Workspace to Hindi
                </span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </button>

              <button
                onClick={() => handleQuickCommand("rewrite_academic")}
                disabled={loading}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-300 bg-slate-50 hover:bg-violet-50/10 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-300 dark:hover:border-violet-500/30 transition-all"
                id="cmd-academic-btn"
              >
                <span className="flex items-center gap-2">
                  <Sparkle size={16} className="text-purple-500" />
                  Rewrite in Academic Style
                </span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </button>

              <button
                onClick={() => handleQuickCommand("rewrite_casual")}
                disabled={loading}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-300 bg-slate-50 hover:bg-violet-50/10 text-left text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-300 dark:hover:border-violet-500/30 transition-all"
                id="cmd-casual-btn"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-amber-500" />
                  Rewrite in Conversational Tone
                </span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800 flex items-center gap-1.5 justify-center">
            <HelpCircle size={12} />
            Workspace sync is automatically active.
          </div>
        </div>
      </div>

      {/* Main Conversational Feed */}
      <div className="lg:col-span-8 flex flex-col h-full">
        <div className="flex-1 rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 flex flex-col h-full overflow-hidden">
          
          {/* Chat Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Gemini 2.5 Active Link</span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 p-2 py-4" id="ai-chat-scroller">
            {messages.map((msg) => {
              const isAi = msg.sender === "ai";
              return (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${isAi ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                >
                  {/* Avatar */}
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    isAi 
                      ? "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300" 
                      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}>
                    {isAi ? <Sparkles size={14} /> : <User size={14} />}
                  </div>

                  {/* Message Bubble */}
                  <div className={`rounded-2xl p-4 text-xs font-medium leading-relaxed ${
                    isAi 
                      ? "bg-slate-50 text-slate-800 dark:bg-slate-950/30 dark:text-slate-200 border border-slate-100/50 dark:border-slate-800/30" 
                      : "bg-violet-600 text-white shadow-md shadow-violet-500/10"
                  }`}>
                    {/* Simplified markdown support */}
                    <div className="whitespace-pre-wrap select-text">
                      {msg.text.split("\n\n").map((para, i) => {
                        // basic bold formatting replacement
                        const formattedText = para.split("**").map((chunk, idx) => {
                          return idx % 2 === 1 ? <strong key={idx} className="font-extrabold">{chunk}</strong> : chunk;
                        });
                        return <p key={i} className={i > 0 ? "mt-2" : ""}>{formattedText}</p>;
                      })}
                    </div>

                    {/* Copier / Send-to-workspace helpers inside bubble */}
                    {isAi && msg.id !== "welcome" && (
                      <div className="mt-3 pt-3 border-t border-slate-200/40 dark:border-slate-800/40 flex gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(msg.text);
                            alert("Copied response text!");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200/50 px-2 py-1 text-[10px] text-slate-500 hover:bg-slate-100 dark:border-slate-800/50 dark:text-slate-400"
                        >
                          <Copy size={10} />
                          Copy Text
                        </button>
                        <button
                          onClick={() => {
                            // strip basic bold notation and append or overwrite
                            const cleanText = msg.text.replace(/\*\*/g, "");
                            onUpdateDocText(cleanText);
                            alert("Inserted response text directly to Workspace handwriting!");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-violet-600 text-white px-2 py-1 text-[10px] hover:bg-violet-700 shadow-sm font-bold"
                        >
                          <ArrowUpRight size={10} />
                          Insert to Workspace
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            
            {loading && (
              <div className="flex gap-3 max-w-[85%] mr-auto" id="chat-loading-bubble">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                  <Sparkles size={14} className="animate-spin" />
                </div>
                <div className="rounded-2xl p-4 text-xs font-medium text-slate-500 bg-slate-50 dark:bg-slate-950/30 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form controls */}
          <form onSubmit={handleSend} className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={loading ? "Generating response..." : "Ask Gemini to compose, explain, translate or write assignments..."}
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-100 bg-slate-50/50 text-xs text-slate-900 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:text-white dark:focus:border-violet-400 dark:focus:bg-slate-900"
              id="ai-chat-input"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/15 transition-transform hover:scale-105 active:scale-95 disabled:opacity-40"
              id="chat-send-btn"
            >
              <Send size={14} />
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}
