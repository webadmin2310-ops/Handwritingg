import React, { useState, useEffect, useRef } from "react";
import { 
  PenTool, 
  Settings, 
  Trash2, 
  Plus, 
  Download, 
  RotateCcw, 
  RotateCw, 
  Eye, 
  Printer, 
  ZoomIn, 
  ZoomOut, 
  Sparkles, 
  Save, 
  FileDown, 
  Copy,
  Info
} from "lucide-react";
import { 
  HANDWRITING_STYLES, 
  PAPER_TYPES, 
  getCharacterRandomStyles 
} from "../utils/handwritingFonts";
import { firebaseServices } from "../services/firebase";
import { HandwriteDocument, DocumentPage, InkColor, PaperId, UserProfile } from "../types";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

interface WorkspacePanelProps {
  currentUser: UserProfile | null;
  initialText?: string;
  onTextUpdated?: (text: string) => void;
  documentToLoad: HandwriteDocument | null;
}

export default function WorkspacePanel({ 
  currentUser, 
  initialText, 
  onTextUpdated,
  documentToLoad 
}: WorkspacePanelProps) {
  
  // Primary Document State
  const [docId, setDocId] = useState(`doc-${Date.now()}`);
  const [docName, setDocName] = useState("Handwritten Homework Assignment");
  const [pages, setPages] = useState<DocumentPage[]>([
    { id: "page-1", text: initialText || "Dear Student,\n\nWelcome to HandWrite AI Pro! This is a realistic handwriting preview canvas. \n\nSimply edit or paste your paragraphs here on any page, select your favorite writing style, choose an ink color, and adjust line spacing or margin widths. \n\nTry increasing 'Natural Randomness' to add authentic micro-rotation offsets to every letter to mimic organic human flow!", pageNumber: 1 }
  ]);
  const [activePageIndex, setActivePageIndex] = useState(0);

  // Style Settings state
  const [selectedStyleId, setSelectedStyleId] = useState("caveat");
  const [selectedInk, setSelectedInk] = useState<InkColor>("blue");
  const [selectedPaper, setSelectedPaper] = useState<PaperId>("ruled");
  const [fontSize, setFontSize] = useState(22); // px
  const [margin, setMargin] = useState(70); // px
  const [lineSpacing, setLineSpacing] = useState(1.6); // multiplier
  const [randomness, setRandomness] = useState(4); // 0 to 10
  
  // Editor/UI Helper states
  const [zoom, setZoom] = useState(100); // % scale
  const [isExporting, setIsExporting] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState("Idle");
  
  // Undo/Redo tracking state
  const [historyStack, setHistoryStack] = useState<DocumentPage[][]>([pages]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const activePageRef = useRef<HTMLDivElement | null>(null);

  // Handle incoming OCR text
  useEffect(() => {
    if (initialText) {
      const updated = [...pages];
      updated[activePageIndex].text = initialText;
      updatePagesAndHistory(updated);
    }
  }, [initialText]);

  // Handle loading historic documents
  useEffect(() => {
    if (documentToLoad) {
      setDocId(documentToLoad.id);
      setDocName(documentToLoad.name);
      setPages(documentToLoad.pages);
      setSelectedStyleId(documentToLoad.styleId);
      setSelectedInk(documentToLoad.inkColor);
      setSelectedPaper(documentToLoad.paperId);
      setFontSize(documentToLoad.fontSize);
      setMargin(documentToLoad.margin);
      setLineSpacing(documentToLoad.lineSpacing);
      setRandomness(documentToLoad.randomness);
      setActivePageIndex(0);
      setHistoryStack([documentToLoad.pages]);
      setHistoryIndex(0);
    }
  }, [documentToLoad]);

  // Ink Color HEX dictionary
  const inkColorsHex: Record<InkColor, string> = {
    blue: "#0c3b8f",      // Deep Fountain Royal Blue
    black: "#1e1e1e",     // Carbon Jet Black
    darkblue: "#031c3c",  // Navy Blue Ink
    red: "#b31414",       // Grading Red Ink
    green: "#075e19"      // Forest Green Ink
  };

  const activeStyle = HANDWRITING_STYLES.find(s => s.id === selectedStyleId) || HANDWRITING_STYLES[0];
  const activePaper = PAPER_TYPES.find(p => p.id === selectedPaper) || PAPER_TYPES[0];

  // Auto-Save mechanism
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      setAutoSaveStatus("Saving...");
      try {
        const docObj: HandwriteDocument = {
          id: docId,
          userId: currentUser?.uid || null,
          name: docName,
          pages,
          styleId: selectedStyleId,
          inkColor: selectedInk,
          paperId: selectedPaper,
          margin,
          lineSpacing,
          fontSize,
          randomness,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await firebaseServices.saveDocument(docObj);
        setAutoSaveStatus("All changes saved");
      } catch (e) {
        console.error(e);
        setAutoSaveStatus("Save error");
      }
    }, 1500);

    return () => clearTimeout(delayDebounce);
  }, [pages, docName, selectedStyleId, selectedInk, selectedPaper, fontSize, margin, lineSpacing, randomness]);

  const updatePagesAndHistory = (newPages: DocumentPage[]) => {
    setPages(newPages);
    if (onTextUpdated) {
      onTextUpdated(newPages.map(p => p.text).join("\n"));
    }
    const nextStack = historyStack.slice(0, historyIndex + 1);
    setHistoryStack([...nextStack, newPages]);
    setHistoryIndex(nextStack.length);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const updated = [...pages];
    updated[activePageIndex].text = e.target.value;
    updatePagesAndHistory(updated);
  };

  // Page managers
  const handleAddPage = () => {
    const newPageNum = pages.length + 1;
    const newPage: DocumentPage = {
      id: `page-${Date.now()}`,
      text: `Draft text for Page ${newPageNum}...`,
      pageNumber: newPageNum
    };
    const updated = [...pages, newPage];
    updatePagesAndHistory(updated);
    setActivePageIndex(pages.length);
  };

  const handleDeletePage = (indexToDelete: number) => {
    if (pages.length <= 1) {
      alert("Documents must have at least 1 page!");
      return;
    }
    const updated = pages
      .filter((_, idx) => idx !== indexToDelete)
      .map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
    updatePagesAndHistory(updated);
    setActivePageIndex(Math.max(0, indexToDelete - 1));
  };

  const handleClearPage = () => {
    const updated = [...pages];
    updated[activePageIndex].text = "";
    updatePagesAndHistory(updated);
  };

  // Undo/Redo controls
  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setPages(historyStack[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setPages(historyStack[historyIndex + 1]);
    }
  };

  // High Resolution PDF & Image Exports
  const handleExportPng = async () => {
    const targetElement = document.getElementById(`handwrite-page-${activePageIndex}`);
    if (!targetElement) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(targetElement, {
        scale: 2.5, // Ultra-high resolution quality
        useCORS: true,
        logging: false
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${docName.replace(/\s+/g, "_")}_Page_${activePageIndex + 1}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Export PNG Error:", e);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF("p", "pt", "a4");
      
      for (let i = 0; i < pages.length; i++) {
        const targetElement = document.getElementById(`handwrite-page-${i}`);
        if (!targetElement) continue;

        // Take high density canvas snapshots of pages
        const canvas = await html2canvas(targetElement, {
          scale: 2.0,
          useCORS: true,
          logging: false
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.95);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        if (i > 0) {
          pdf.addPage();
        }
        
        pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      }
      
      pdf.save(`${docName.replace(/\s+/g, "_")}.pdf`);
    } catch (e) {
      console.error("Export PDF Error:", e);
    } finally {
      setIsExporting(false);
    }
  };

  // Helper renderer to render text characters with seeded micro-randomness
  const renderLineText = (lineText: string, lineIdx: number) => {
    if (!lineText.trim()) return <div className="h-[28px]" key={lineIdx} />;
    
    // Split into characters to apply letter-by-letter inline randomness
    return (
      <div key={lineIdx} className="w-full flex flex-wrap">
        {lineText.split("").map((char, charIdx) => {
          const randStyle = getCharacterRandomStyles(char, lineIdx * 1000 + charIdx, randomness);
          return (
            <span 
              key={charIdx} 
              style={{ 
                ...randStyle, 
                fontFamily: activeStyle.fontFamily, 
                color: inkColorsHex[selectedInk],
                whiteSpace: char === " " ? "pre" : "normal"
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 h-full" id="handwrite-workspace-wrapper">
      
      {/* Side Control panel (Left) */}
      <div className="lg:col-span-5 space-y-4">
        
        {/* Document Title header block */}
        <div className="rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className="font-extrabold text-slate-850 dark:text-white outline-none border-b border-transparent focus:border-violet-500 w-full text-base"
              placeholder="Enter Document Title..."
              id="doc-title-input"
            />
          </div>
          
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${autoSaveStatus.startsWith("Saving") ? "bg-amber-500 animate-ping" : "bg-emerald-500"}`} />
              {autoSaveStatus}
            </span>
            <span className="font-semibold uppercase tracking-wider">
              {pages.length} Page(s) • Total Words: {pages.reduce((acc, p) => acc + p.text.split(/\s+/).filter(Boolean).length, 0)}
            </span>
          </div>
        </div>

        {/* Paper Stylist controls */}
        <div className="rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 space-y-5">
          
          {/* Section: Styles Selection (25+) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Handwriting Style</label>
              <span className="text-[10px] bg-violet-50 px-2 py-0.5 rounded-full text-violet-700 dark:bg-violet-950/20 dark:text-violet-400 font-bold">27 Styles Loaded</span>
            </div>
            
            <select
              value={selectedStyleId}
              onChange={(e) => setSelectedStyleId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-950/30 dark:text-white"
              id="font-style-select"
            >
              {HANDWRITING_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.name} ({style.category.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Color & Paper Layout options */}
          <div className="grid grid-cols-2 gap-4">
            {/* Color Select */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Ink Color</label>
              <div className="flex gap-1.5 flex-wrap" id="ink-color-picker">
                {(Object.keys(inkColorsHex) as InkColor[]).map((col) => (
                  <button
                    key={col}
                    onClick={() => setSelectedInk(col)}
                    className={`h-7 w-7 rounded-full transition-all flex items-center justify-center border ${
                      selectedInk === col 
                        ? "scale-110 shadow-md ring-2 ring-violet-500/20 border-slate-300" 
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: inkColorsHex[col] }}
                    title={`Select ${col} ink`}
                  />
                ))}
              </div>
            </div>

            {/* Paper Select */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Paper Background</label>
              <select
                value={selectedPaper}
                onChange={(e) => setSelectedPaper(e.target.value as PaperId)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-950/30 dark:text-white"
                id="paper-select"
              >
                {PAPER_TYPES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Spacing adjustments Sliders */}
          <div className="space-y-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            {/* Font Size slider */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-600 dark:text-slate-300">
                <span>Font Scale</span>
                <span className="font-mono text-violet-600 dark:text-violet-400">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="14"
                max="36"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            {/* Margins width */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-600 dark:text-slate-300">
                <span>Left/Right Margins</span>
                <span className="font-mono text-violet-600 dark:text-violet-400">{margin}px</span>
              </div>
              <input
                type="range"
                min="20"
                max="120"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            {/* Line Spacing */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-600 dark:text-slate-300">
                <span>Line Spacing</span>
                <span className="font-mono text-violet-600 dark:text-violet-400">{lineSpacing}x</span>
              </div>
              <input
                type="range"
                min="1.2"
                max="2.5"
                step="0.1"
                value={lineSpacing}
                onChange={(e) => setLineSpacing(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            {/* Randomness */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-600 dark:text-slate-300">
                <span>Natural Handwriting Randomness</span>
                <span className="font-mono text-violet-600 dark:text-violet-400">{randomness}/10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={randomness}
                onChange={(e) => setRandomness(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>
          </div>

        </div>

        {/* Text Input area */}
        <div className="rounded-3xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Page Content Editor</h3>
            
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 dark:hover:bg-slate-800"
                title="Undo"
              >
                <RotateCcw size={14} />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyIndex >= historyStack.length - 1}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-30 dark:hover:bg-slate-800"
                title="Redo"
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          <textarea
            value={pages[activePageIndex]?.text || ""}
            onChange={handleTextChange}
            placeholder="Type or paste the words here that you wish to convert into handwritten text. Use simple paragraphs for proper spacing."
            className="w-full mt-3 p-4 rounded-2xl border border-slate-100 bg-slate-50/50 text-xs text-slate-800 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-200 dark:focus:border-violet-400 dark:focus:bg-slate-900 min-h-[160px] resize-none font-sans leading-relaxed"
            id="page-content-textarea"
          />

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              onClick={handleClearPage}
              className="text-xs font-bold text-rose-500 hover:underline"
            >
              Clear Page
            </button>
            
            <div className="flex gap-2">
              {pages.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => setActivePageIndex(idx)}
                  className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition-all ${
                    idx === activePageIndex 
                      ? "bg-violet-600 text-white" 
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-750"
                  }`}
                >
                  P{idx + 1}
                </button>
              ))}
              <button
                onClick={handleAddPage}
                className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-750 flex items-center justify-center"
                title="Add new page"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Main Handwriting Sheet View (Right) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        
        {/* Workspace Toolbar (Zoom, Export options) */}
        <div className="rounded-3xl border border-slate-200/60 bg-white p-4 shadow-sm dark:border-slate-800/40 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              <Eye size={14} className="text-violet-600" /> Live Canvas
            </span>
            
            {/* Zoom Controls */}
            <div className="flex items-center gap-2 border-l border-slate-150 pl-4 dark:border-slate-800" id="zoom-controls">
              <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="text-slate-400 hover:text-slate-600"><ZoomOut size={14} /></button>
              <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 w-10 text-center">{zoom}%</span>
              <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="text-slate-400 hover:text-slate-600"><ZoomIn size={14} /></button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPng}
              disabled={isExporting}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850"
              id="export-png-btn"
            >
              <Download size={13} />
              PNG
            </button>
            <button
              onClick={handleExportPdf}
              disabled={isExporting}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-850 dark:bg-violet-600 dark:hover:bg-violet-700"
              id="export-pdf-btn"
            >
              <FileDown size={13} />
              {isExporting ? "Exporting..." : "Download PDF"}
            </button>
          </div>
        </div>

        {/* Scaled Sheets Scroller Stack */}
        <div className="flex-1 overflow-auto rounded-3xl border border-slate-200/40 bg-slate-100 p-8 dark:border-slate-800/40 dark:bg-slate-950 flex flex-col items-center justify-start gap-8 select-none min-h-[500px]">
          
          {pages.map((p, idx) => (
            <div 
              key={p.id}
              className="relative shrink-0 flex flex-col"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center", marginBottom: `${(zoom / 100 - 1) * 800}px` }}
            >
              {/* Paper Shell */}
              <div
                id={`handwrite-page-${idx}`}
                className={`relative w-[595px] h-[842px] p-10 shadow-xl border border-slate-200 overflow-hidden ${activePaper.className}`}
                style={{ 
                  paddingLeft: `${margin}px`, 
                  paddingRight: `${margin}px`,
                  fontFamily: activeStyle.fontFamily,
                  lineHeight: `${28 * lineSpacing}px`
                }}
              >
                {/* Visual margin border lines overlay if notebook / exam */}
                {selectedPaper === "notebook" && (
                  <div className="absolute top-0 bottom-0 left-[79px] w-[2px] bg-rose-300/60 pointer-events-none" />
                )}
                {selectedPaper === "exam_sheet" && (
                  <>
                    <div className="absolute top-0 bottom-0 left-[40px] w-[1px] bg-blue-300/60 pointer-events-none" />
                    <div className="absolute top-0 bottom-0 left-[44px] w-[1px] bg-blue-300/60 pointer-events-none" />
                  </>
                )}

                {/* Simulated page number */}
                <div className="absolute bottom-6 right-10 text-[10px] font-mono uppercase text-slate-400">
                  Page {idx + 1} of {pages.length}
                </div>

                {/* Handwritten Content Block */}
                <div 
                  className="w-full h-full select-text"
                  style={{ 
                    fontSize: `${fontSize}px`, 
                    color: inkColorsHex[selectedInk],
                  }}
                >
                  {p.text.split("\n").map((line, lineIndex) => (
                    <div key={lineIndex} style={{ marginBottom: `${fontSize * (lineSpacing - 1.1)}px` }}>
                      {renderLineText(line, lineIndex)}
                    </div>
                  ))}
                </div>

              </div>

              {/* Page deletion action overlays */}
              {pages.length > 1 && (
                <button
                  onClick={() => handleDeletePage(idx)}
                  className="absolute right-[-44px] top-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-2 shadow-lg transition-transform hover:scale-110 active:scale-95"
                  title="Delete page"
                  id={`del-page-overlay-${idx}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}

        </div>

      </div>

    </div>
  );
}
