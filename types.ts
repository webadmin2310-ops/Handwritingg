export type HandwritingStyleId = string;

export interface HandwritingStyle {
  id: HandwritingStyleId;
  name: string;
  category: "cursive" | "male" | "female" | "student" | "artistic";
  fontFamily: string;
  gender: "male" | "female" | "unspecified";
  sampleText: string;
}

export type InkColor = "blue" | "black" | "darkblue" | "red" | "green";

export type PaperId = "plain" | "ruled" | "notebook" | "graph" | "exam_sheet";

export interface PaperType {
  id: PaperId;
  name: string;
  className: string;
  description: string;
}

export interface DocumentPage {
  id: string;
  text: string;
  pageNumber: number;
}

export interface HandwriteDocument {
  id: string;
  userId: string | null; // null for guest mode
  name: string;
  pages: DocumentPage[];
  styleId: HandwritingStyleId;
  inkColor: InkColor;
  paperId: PaperId;
  margin: number; // in px
  lineSpacing: number; // spacing multiplier or px
  fontSize: number; // in px
  randomness: number; // 0 to 10
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export interface OcrHistory {
  id: string;
  userId: string | null;
  fileName: string;
  fileSize: number;
  extractedText: string;
  enhancedText?: string;
  confidence: number;
  timestamp: string;
  language: "eng" | "hin" | "both";
  usedGemini: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: "admin" | "user";
  plan: "free" | "pro";
  createdAt: string;
}

export interface AppFeedback {
  id: string;
  userId: string | null;
  userEmail: string;
  userName: string;
  rating: number;
  message: string;
  category: "bug" | "feature" | "general" | "praise";
  createdAt: string;
  status: "pending" | "resolved";
}

export interface AppAnalytics {
  totalUsers: number;
  totalDocuments: number;
  totalConversions: number;
  totalSubscriptions: number;
  revenue: number;
  dailyConversions: { date: string; count: number }[];
  stylePopularity: { name: string; count: number }[];
  paperPopularity: { name: string; count: number }[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}
