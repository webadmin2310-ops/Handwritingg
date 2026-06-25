import React, { useState, useEffect } from "react";
import { LogIn, UserPlus, Lock, Mail, User, ShieldCheck, Sparkles, LogOut, CheckCircle } from "lucide-react";
import { firebaseServices } from "../services/firebase";
import { UserProfile } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, currentUser, onLogout }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isOpen) {
      setError("");
      setSuccess("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isSignUp) {
        if (!displayName.trim()) {
          throw new Error("Full Name is required");
        }
        const user = await firebaseServices.signup(email, password, displayName);
        setSuccess("Account created successfully!");
        setTimeout(() => {
          onAuthSuccess(user);
          onClose();
        }, 1200);
      } else {
        const user = await firebaseServices.login(email, password);
        setSuccess("Logged in successfully!");
        setTimeout(() => {
          onAuthSuccess(user);
          onClose();
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="auth-modal-overlay">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-100 bg-white/95 p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900/95 transition-all">
        
        {/* Glow decoration */}
        <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-violet-400/20 blur-2xl dark:bg-violet-600/20" />
        <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl dark:bg-emerald-600/20" />

        {currentUser ? (
          /* Profile Details if Logged In */
          <div className="relative text-center" id="auth-profile-container">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-600 text-white shadow-lg">
              <User size={32} />
            </div>
            
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {currentUser.displayName}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{currentUser.email}</p>

            <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-slate-50 p-4 text-left dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Account Tier</span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  currentUser.plan === "pro" 
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" 
                    : "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300"
                }`}>
                  <Sparkles size={10} />
                  {currentUser.plan.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Access Level</span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  currentUser.role === "admin"
                    ? "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                }`}>
                  <ShieldCheck size={10} />
                  {currentUser.role.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Storage Sync</span>
                <span className="text-xs text-slate-700 dark:text-slate-300">
                  {firebaseServices.isFirebaseConnected() ? "Connected to Cloud" : "Local Database Persistence"}
                </span>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-850"
                id="profile-close-btn"
              >
                Close Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="flex-1 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                id="profile-logout-btn"
              >
                <span className="flex items-center justify-center gap-2">
                  <LogOut size={16} /> Sign Out
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* Sign In or Sign Up Form */
          <div className="relative" id="auth-form-container">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                <Sparkles size={12} />
                HandWrite AI Pro Accounts
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {isSignUp ? "Create Account" : "Welcome Back"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isSignUp ? "Sign up to save unlimited documents and sync history" : "Sign in to access your custom handwriting styles"}
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-950/30 dark:text-rose-400" id="auth-error-msg">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400" id="auth-success-msg">
                <CheckCircle size={16} className="text-emerald-500" />
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">Full Name</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <User size={18} />
                    </span>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-violet-400 dark:focus:bg-slate-900"
                      id="signup-name-input"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">Email Address</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-violet-400 dark:focus:bg-slate-900"
                    id="auth-email-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">Password</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock size={18} />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-violet-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-violet-400 dark:focus:bg-slate-900"
                    id="auth-pass-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                id="auth-submit-btn"
              >
                {loading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <button 
                onClick={() => setIsSignUp(!isSignUp)} 
                className="font-medium text-violet-600 hover:underline dark:text-violet-400"
                id="toggle-auth-mode-btn"
              >
                {isSignUp ? "Already have an account? Sign In" : "Need an account? Create one"}
              </button>
              
              <button 
                onClick={() => {
                  setEmail("mray97495@gmail.com");
                  setPassword("admin123");
                  setIsSignUp(false);
                  setError("Admin credential pre-filled. Press submit to log in.");
                }} 
                className="font-medium hover:underline text-amber-600 dark:text-amber-400"
                id="admin-demo-shortcut"
              >
                Auto-fill Admin
              </button>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  // guest mode triggers with high quality guest details
                  const guest: UserProfile = {
                    uid: "guest-user-id",
                    email: "guest@handwrite.ai",
                    displayName: "Creative Guest",
                    role: "user",
                    plan: "free",
                    createdAt: new Date().toISOString()
                  };
                  onAuthSuccess(guest);
                  onClose();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                id="guest-mode-trigger"
              >
                Continue in Guest Mode &rarr;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
