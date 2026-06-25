import { useState } from "react";
import { Sparkles, CheckCircle, Zap, ShieldCheck, CreditCard } from "lucide-react";
import { firebaseServices } from "../services/firebase";
import { UserProfile } from "../types";

interface PremiumBannerProps {
  currentUser: UserProfile | null;
  onUpgradeSuccess: (updatedUser: UserProfile) => void;
}

export default function PremiumBanner({ currentUser, onUpgradeSuccess }: PremiumBannerProps) {
  const [loading, setLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("4111 2222 3333 4444");

  if (!currentUser || currentUser.plan === "pro") return null;

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      // Direct high fidelity mockup upgrade
      const allUsers = await firebaseServices.getAllUsers();
      const updatedUsers = await firebaseServices.toggleUserPlan(currentUser.uid);
      
      const updatedUser = { ...currentUser, plan: "pro" as const };
      firebaseServices.setCurrentUser(updatedUser);
      onUpgradeSuccess(updatedUser);
      setShowCheckout(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 p-6 text-white shadow-xl md:p-8" id="premium-banner-wrapper">
      {/* Decorative circles */}
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles size={12} />
            Unlock Unlimited Features
          </span>
          <h2 className="text-2xl font-bold md:text-3xl">Go HandWrite AI Pro</h2>
          <p className="text-sm text-violet-100 max-w-xl">
            Get complete access to 25+ realistic handwriting fonts, unlimited Hindi & English document scans, high-resolution multi-page PDF exports, and our Gemini smart assistant proxy.
          </p>
        </div>
        <button
          onClick={() => setShowCheckout(true)}
          className="cursor-pointer rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-violet-700 shadow-lg transition-transform hover:scale-105 active:scale-95"
          id="banner-upgrade-trigger"
        >
          Upgrade for $9/mo
        </button>
      </div>

      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md" id="checkout-modal-overlay">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 text-slate-800 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Zap className="text-amber-500 fill-amber-500" />
              Pro Account Checkout
            </h3>
            <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
              Complete this fully integrated sandbox transaction to activate Pro immediately.
            </p>

            <div className="mt-4 space-y-3 bg-slate-50 p-4 rounded-2xl dark:bg-slate-800/50 text-xs">
              <div className="flex justify-between">
                <span>Plan:</span>
                <span className="font-semibold">HandWrite AI Pro (Monthly)</span>
              </div>
              <div className="flex justify-between">
                <span>Access:</span>
                <span className="font-semibold">All 25+ Styles & Gemini Assistants</span>
              </div>
              <div className="flex justify-between border-t border-slate-200/50 pt-2 dark:border-slate-700">
                <span className="font-bold text-slate-700 dark:text-slate-200">Total Due:</span>
                <span className="font-bold text-violet-600 dark:text-violet-400">$9.00 / month</span>
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleUpgrade(); }} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">CARDHOLDER NAME</label>
                <input
                  type="text"
                  required
                  placeholder="Jane Doe"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  id="checkout-cardname"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">CARD DETAILS</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <CreditCard size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4111 2222 3333 4444"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    id="checkout-cardnumber"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">EXPIRY</label>
                  <input
                    type="text"
                    required
                    placeholder="12/28"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">CVV</label>
                  <input
                    type="password"
                    required
                    placeholder="•••"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  id="checkout-cancel"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                  id="checkout-pay"
                >
                  {loading ? "Processing..." : "Pay $9.00"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
