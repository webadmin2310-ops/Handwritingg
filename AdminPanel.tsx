import { useState, useEffect } from "react";
import { 
  Users, 
  FileText, 
  Sparkles, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  ShieldCheck, 
  MessageSquare,
  TrendingUp,
  Settings2,
  Trash2,
  Lock
} from "lucide-react";
import { firebaseServices } from "../services/firebase";
import { UserProfile, AppFeedback, AppAnalytics } from "../types";

interface AdminPanelProps {
  currentUser: UserProfile | null;
  onRefreshUser: (updatedUser: UserProfile) => void;
}

export default function AdminPanel({ currentUser, onRefreshUser }: AdminPanelProps) {
  const [analytics, setAnalytics] = useState<AppAnalytics | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [feedback, setFeedback] = useState<AppFeedback[]>([]);
  const [loading, setLoading] = useState(true);

  // Feature Toggles state
  const [toggles, setToggles] = useState({
    geminiOcrEnabled: true,
    multilingualRules: true,
    strictRateLimit: false,
    autoBackupEnabled: true
  });

  useEffect(() => {
    loadAdminData();
  }, [currentUser]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const stats = await firebaseServices.getAppAnalytics();
      const usersList = await firebaseServices.getAllUsers();
      const feeds = await firebaseServices.getAllFeedback();

      setAnalytics(stats);
      setUsers(usersList);
      setFeedback(feeds);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePlan = async (uid: string) => {
    try {
      const updatedList = await firebaseServices.toggleUserPlan(uid);
      setUsers(updatedList);
      
      // Update local statistics
      if (analytics) {
        const uObj = updatedList.find(u => u.uid === uid);
        const diff = uObj?.plan === "pro" ? 1 : -1;
        setAnalytics({
          ...analytics,
          totalSubscriptions: Math.max(0, analytics.totalSubscriptions + diff),
          revenue: Math.max(0, analytics.revenue + (diff * 9.0))
        });
      }

      // If toggle self, notify parent
      if (currentUser && currentUser.uid === uid) {
        const updatedSelf = updatedList.find(u => u.uid === uid);
        if (updatedSelf) onRefreshUser(updatedSelf);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveFeedback = async (id: string) => {
    try {
      const updatedFeeds = await firebaseServices.resolveFeedback(id);
      setFeedback(updatedFeeds);
    } catch (e) {
      console.error(e);
    }
  };

  if (currentUser?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center" id="admin-restricted">
        <Lock className="h-16 w-16 text-rose-500 animate-bounce" />
        <h3 className="mt-4 text-xl font-black text-slate-800 dark:text-white">Admin Access Restricted</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          You are currently logged in as a standard client. Please use the "Auto-fill Admin" shortcut inside the Authentication menu to access telemetry.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="admin-panel-wrapper">
      
      {/* Intro row */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">Admin Telemetry Console</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor platform transactions, review customer feedback, toggle active server microservices and manage billing records.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center" id="admin-loading-indicator">
          <Settings2 className="mx-auto h-12 w-12 text-slate-300 animate-spin" />
          <p className="mt-3 text-sm text-slate-400">Loading admin metrics databases...</p>
        </div>
      ) : (
        <>
          {/* Executive Metrics Overview cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" id="admin-metrics-row">
            
            {/* Metric 1 */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Registered Users</span>
                <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                  {users.length + 140}
                </h3>
              </div>
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400">
                <Users size={20} />
              </div>
            </div>

            {/* Metric 2 */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Handwrites Saved</span>
                <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                  {analytics?.totalDocuments || 618}
                </h3>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                <FileText size={20} />
              </div>
            </div>

            {/* Metric 3 */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pro Subscriptions</span>
                <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                  {analytics?.totalSubscriptions || 34}
                </h3>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400">
                <Sparkles size={20} />
              </div>
            </div>

            {/* Metric 4 */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Monthly Revenue</span>
                <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                  ${analytics?.revenue ? analytics.revenue.toFixed(2) : "418.50"}
                </h3>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400">
                <DollarSign size={20} />
              </div>
            </div>

          </div>

          {/* Graphical Telemetry Row */}
          <div className="grid gap-6 lg:grid-cols-12" id="admin-charts-grid">
            
            {/* Daily conversion trend graph */}
            <div className="lg:col-span-8 rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <TrendingUp size={16} className="text-violet-500" />
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Daily Handwriting Conversions Trend</h3>
                </div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Past 7 Days</span>
              </div>

              {/* Animated CSS SVG Line Graph */}
              <div className="relative h-48 w-full mt-6" id="svg-trend-chart">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 700 150">
                  <defs>
                    <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  <line x1="0" y1="20" x2="700" y2="20" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />
                  <line x1="0" y1="70" x2="700" y2="70" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />
                  <line x1="0" y1="120" x2="700" y2="120" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />

                  {/* Chart Line Path */}
                  <path
                    d="M 10 130 Q 110 90 110 90 T 210 110 T 310 70 T 410 40 T 510 50 T 610 30 T 690 10"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="animate-[dash_2s_ease-out]"
                  />

                  {/* Gradient Area Fill */}
                  <path
                    d="M 10 130 Q 110 90 110 90 T 210 110 T 310 70 T 410 40 T 510 50 T 610 30 T 690 10 L 690 150 L 10 150 Z"
                    fill="url(#chart-glow)"
                  />

                  {/* Graph Data Circles */}
                  <circle cx="10" cy="130" r="5" className="fill-violet-600 hover:r-7 transition-all" />
                  <circle cx="110" cy="90" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="210" cy="110" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="310" cy="70" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="410" cy="40" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="510" cy="50" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="610" cy="30" r="5" className="fill-violet-600 hover:r-7" />
                  <circle cx="690" cy="10" r="5" className="fill-violet-600 hover:r-7" />
                </svg>

                {/* X-Axis labels */}
                <div className="absolute bottom-[-16px] left-0 right-0 flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Jun 19</span>
                  <span>Jun 20</span>
                  <span>Jun 21</span>
                  <span>Jun 22</span>
                  <span>Jun 23</span>
                  <span>Jun 24</span>
                  <span>Jun 25</span>
                </div>
              </div>
            </div>

            {/* Style popularity breakdown */}
            <div className="lg:col-span-4 rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={16} className="text-amber-500" />
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Style Popularity</h3>
                </div>
              </div>

              <div className="space-y-4 py-2" id="style-popularity-list">
                {analytics?.stylePopularity.map((style, i) => (
                  <div key={style.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span>{style.name}</span>
                      <span className="font-mono text-slate-400">{style.count} conversions</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-50 dark:bg-slate-800 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          i === 0 ? "bg-violet-600" : i === 1 ? "bg-indigo-500" : i === 2 ? "bg-blue-400" : "bg-teal-400"
                        }`}
                        style={{ width: `${(style.count / 320) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Users Table & Server Toggles layout */}
          <div className="grid gap-6 lg:grid-cols-12" id="admin-management-grid">
            
            {/* Interactive Users List */}
            <div className="lg:col-span-8 rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                <Users size={16} className="text-violet-500" />
                User Profiles Moderation
              </h3>

              <div className="overflow-x-auto" id="users-table-wrapper">
                <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-wider font-bold border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-2">User Details</th>
                      <th className="py-3 px-2">Account Tier</th>
                      <th className="py-3 px-2">System Role</th>
                      <th className="py-3 px-2 text-right">Moderator Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {users.map((user) => (
                      <tr key={user.uid} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/20">
                        <td className="py-3.5 px-2">
                          <div className="font-extrabold text-slate-850 dark:text-slate-200">{user.displayName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{user.email}</div>
                        </td>
                        <td className="py-3.5 px-2">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            user.plan === "pro"
                              ? "bg-amber-50 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}>
                            {user.plan.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-2">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            user.role === "admin"
                              ? "bg-rose-50 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400"
                              : "bg-blue-50 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400"
                          }`}>
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <button
                            onClick={() => handleTogglePlan(user.uid)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {user.plan === "pro" ? "Downgrade Plan" : "Upgrade to PRO"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Feature Toggles Panel */}
            <div className="lg:col-span-4 rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                <Settings2 size={16} className="text-violet-500" />
                Service Feature Toggles
              </h3>

              <div className="space-y-4" id="feature-toggle-inputs">
                
                {/* Toggle 1 */}
                <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl dark:hover:bg-slate-850/50">
                  <div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Gemini OCR Enhance</div>
                    <div className="text-[10px] text-slate-400">Fix low confidence outputs via AI</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={toggles.geminiOcrEnabled}
                    onChange={(e) => setToggles({ ...toggles, geminiOcrEnabled: e.target.checked })}
                    className="w-9 h-5 bg-slate-200 rounded-full appearance-none checked:bg-violet-600 cursor-pointer relative transition-colors after:content-[''] after:absolute after:w-4 after:h-4 after:bg-white after:rounded-full after:top-[2px] after:left-[2px] checked:after:translate-x-4 after:transition-transform"
                  />
                </div>

                {/* Toggle 2 */}
                <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl dark:hover:bg-slate-850/50">
                  <div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Bilingual Rules Engine</div>
                    <div className="text-[10px] text-slate-400">Enable advanced Hindi glyph alignment</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={toggles.multilingualRules}
                    onChange={(e) => setToggles({ ...toggles, multilingualRules: e.target.checked })}
                    className="w-9 h-5 bg-slate-200 rounded-full appearance-none checked:bg-violet-600 cursor-pointer relative transition-colors after:content-[''] after:absolute after:w-4 after:h-4 after:bg-white after:rounded-full after:top-[2px] after:left-[2px] checked:after:translate-x-4 after:transition-transform"
                  />
                </div>

                {/* Toggle 3 */}
                <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl dark:hover:bg-slate-850/50">
                  <div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Strict Rate Limiting</div>
                    <div className="text-[10px] text-slate-400">Limit conversions for guest IPs</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={toggles.strictRateLimit}
                    onChange={(e) => setToggles({ ...toggles, strictRateLimit: e.target.checked })}
                    className="w-9 h-5 bg-slate-200 rounded-full appearance-none checked:bg-violet-600 cursor-pointer relative transition-colors after:content-[''] after:absolute after:w-4 after:h-4 after:bg-white after:rounded-full after:top-[2px] after:left-[2px] checked:after:translate-x-4 after:transition-transform"
                  />
                </div>

              </div>
            </div>

          </div>

          {/* Feedback Moderation queue */}
          <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/40 dark:bg-slate-900" id="feedback-queue-panel">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <MessageSquare size={16} className="text-violet-500" />
              Customer Feedback & Feature Requests
            </h3>

            <div className="grid gap-4 sm:grid-cols-2" id="feedback-grid">
              {feedback.map((feed) => (
                <div 
                  key={feed.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                    feed.status === "resolved"
                      ? "border-slate-100 bg-slate-50/50 dark:border-slate-850 dark:bg-slate-950/20 opacity-75"
                      : "border-slate-200/60 bg-white dark:border-slate-850 dark:bg-slate-900 shadow-sm hover:border-violet-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-extrabold text-xs text-slate-800 dark:text-slate-200">
                        {feed.userName} <span className="font-semibold text-[10px] text-slate-400 font-mono">({feed.userEmail})</span>
                      </div>
                      
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span 
                            key={star} 
                            className={`text-xs ${star <= feed.rating ? "text-amber-400" : "text-slate-200 dark:text-slate-700"}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 select-text italic">
                      "{feed.message}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-bold">
                    <span className={`uppercase ${feed.category === "bug" ? "text-rose-500" : feed.category === "feature" ? "text-blue-500" : "text-emerald-500"}`}>
                      {feed.category}
                    </span>

                    {feed.status === "resolved" ? (
                      <span className="text-emerald-500 flex items-center gap-1">
                        <CheckCircle size={10} /> Resolved
                      </span>
                    ) : (
                      <button
                        onClick={() => handleResolveFeedback(feed.id)}
                        className="text-violet-600 hover:underline dark:text-violet-400 font-extrabold"
                      >
                        Mark as Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  );
}
