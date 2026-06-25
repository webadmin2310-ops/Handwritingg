import { 
  PenTool, 
  ScanLine, 
  History, 
  MessageSquareCode, 
  Settings, 
  Sparkles, 
  User, 
  Sun, 
  Moon 
} from "lucide-react";
import { UserProfile } from "../types";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  onOpenAuth, 
  darkMode, 
  setDarkMode 
}: NavbarProps) {
  
  const navItems = [
    { id: "workspace", label: "Workspace", icon: PenTool },
    { id: "ocr", label: "OCR Scanner", icon: ScanLine },
    { id: "assistant", label: "AI Assistant", icon: MessageSquareCode },
    { id: "history", label: "History Logs", icon: History },
  ];

  // If user is admin, allow visiting Admin panel
  if (currentUser?.role === "admin") {
    navItems.push({ id: "admin", label: "Admin Console", icon: Settings });
  }

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-7xl px-4" id="global-navbar">
      <div className="flex h-16 items-center justify-between rounded-2xl border border-white/20 bg-white/70 px-4 shadow-lg backdrop-blur-md dark:border-slate-800/40 dark:bg-slate-900/70 md:px-6 transition-all">
        
        {/* Brand Title */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab("workspace")} id="navbar-brand">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-600 text-white shadow-md">
            <PenTool size={20} className="animate-pulse" />
          </div>
          <div>
            <span className="text-sm font-black tracking-tight text-slate-900 dark:text-white md:text-base">
              HandWrite <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">AI Pro</span>
            </span>
            <div className="hidden text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest md:block">
              Premium Generation
            </div>
          </div>
        </div>

        {/* Tab Actions */}
        <nav className="flex items-center gap-1.5 md:gap-2" id="navbar-nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold md:px-3.5 md:py-2.5 md:text-sm transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/15 scale-105"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50"
                }`}
                id={`nav-link-${item.id}`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User profile / theme toggle */}
        <div className="flex items-center gap-2 md:gap-3" id="navbar-right-actions">
          {/* Light/Dark Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-xl border border-slate-200/50 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800/50 transition-colors"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            id="theme-toggle-btn"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* User auth */}
          <button
            onClick={onOpenAuth}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all md:px-4 md:py-2 ${
              currentUser
                ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/30 dark:bg-violet-950/20 dark:text-violet-300"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
            id="profile-auth-trigger"
          >
            <User size={14} />
            <span className="hidden max-w-[80px] truncate sm:inline">
              {currentUser ? currentUser.displayName.split(" ")[0] : "Sign In"}
            </span>
            {currentUser?.plan === "pro" && (
              <span className="ml-0.5 rounded-full bg-amber-500 p-0.5 text-white" title="Pro Account">
                <Sparkles size={8} className="fill-white" />
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
