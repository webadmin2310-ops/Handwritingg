# HandWrite AI Pro

A sophisticated, full-stack React + Express desktop-optimized suite that replicates ultra-realistic handwriting styles. By combining dual bilingual OCR engines (Tesseract.js) with Gemini 2.5 context and correction algorithms, the platform translates raw inputs into printable handwritten notebook papers, exports flawless PDF documents, and synchronizes telemetry databases via a secure backend API proxy.

## 🎨 Theme: Sophisticated Dark
The application uses the **Sophisticated Dark** design system, featuring a deep obsidian workspace gradient with luxurious indigo-violet glow borders, glassmorphic panel backdrops (`backdrop-blur-xl`), and crisp high-contrast text.

---

## 🛠️ Tech Stack & Key Modules
1. **Frontend**: React 18+ (Vite), Tailwind CSS 4.0, Lucide-React icons, Framer Motion animations.
2. **Backend**: Node.js Express server (`server.ts`) acting as an API proxy to shield Gemini API credentials from the client-side.
3. **OCR Processing**: Tesseract.js bilingual scanning engine.
4. **AI Generation**: `@google/genai` Node.js SDK on the server, serving prompt refining, formatting, grammar correction, and smart interactive chats.
5. **Durable Persistence**: Firebase Firestore database synchronization for document storage, OCR audit records, and user feedback pipelines.
6. **PDF Generation**: HTML2Canvas + jsPDF vector drawing layer with realistic ruled paper margins.

---

## ⚙️ Local Development Setup

To run this project on your machine, follow these instructions:

### 1. Prerequisites
- Ensure you have **Node.js** installed (v18 or higher recommended).
- Ensure you have **npm** or **yarn** installed.

### 2. Install Dependencies
Navigate to the project root directory and run:
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root directory and copy the contents from `.env.example`:
```bash
cp .env.example .env
```
Fill in your specific API keys:
- `GEMINI_API_KEY`: Your Google Gemini developer API key.
- `VITE_FIREBASE_API_KEY` etc. (Optional, if you wish to override the default Firebase project setup).

### 4. Run the Dev Server
Launch the development server with Hot Module Replacement and live typescript stripping:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 5. Build for Production
To bundle and compile both the React client and the Express backend server into optimized production artifacts:
```bash
npm run build
```
This produces:
- A compiled static client bundle in `/dist`.
- A single bundled, self-contained, high-performance CJS server file at `/dist/server.cjs` via `esbuild`.

### 6. Run Production Server
Once built, launch the compiled production bundle with:
```bash
npm run start
```

---

## 📁 Project Architecture & Files

```
├── .env.example             # Template for secure environment credentials
├── .gitignore               # Ignored build artifacts and dependencies
├── index.html               # Main application viewport template
├── package.json             # Root dependency configuration & scripts
├── server.ts                # Express backend with Vite integration & Gemini API proxy
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite Bundler configuration with tailwindcss/vite plugin
├── src/
│   ├── main.tsx             # Application entry-point
│   ├── App.tsx              # Primary state hub, global theme, and view controller
│   ├── index.css            # Stylesheets with the Sophisticated Dark custom overrides
│   ├── types.ts             # Strict, shared TypeScript contracts and interfaces
│   ├── components/          # Reusable view panels
│   │   ├── AdminPanel.tsx   # Dashboard telemetry with animated CSS Line Graphs
│   │   ├── AiChatPanel.tsx  # Dynamic interactive Gemini chat side-bar
│   │   ├── AuthModal.tsx    # Authentication mock & custom shortcuts for database testing
│   │   ├── HistoryPanel.tsx # Grid tracking previous conversions
│   │   ├── Navbar.tsx       # Glassmorphic responsive header controls
│   │   ├── OcrPanel.tsx     # Double-column image/PDF uploader & scanner
│   │   ├── PremiumBanner.tsx# Tier-upgrade triggers
│   │   └── WorkspacePanel.tsx# Text editing, canvas render & PDF download options
│   ├── services/
│   │   ├── firebase.ts      # Cloud persistence & mock fallback database managers
│   │   ├── geminiService.ts # API request clients for context generation
│   │   └── ocrService.ts    # Frontend Tesseract wrapper
│   └── utils/
│       └── handwritingFonts.ts # Array of handwriting styling variables & rules
```
