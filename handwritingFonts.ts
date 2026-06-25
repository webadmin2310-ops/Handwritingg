import React from "react";
import { HandwritingStyle, PaperType } from "../types";

export const HANDWRITING_STYLES: HandwritingStyle[] = [
  {
    id: "caveat",
    name: "Dr. Clara (Caveat)",
    category: "cursive",
    fontFamily: "'Caveat', cursive",
    gender: "female",
    sampleText: "A quick brown fox jumps over the lazy dog."
  },
  {
    id: "architects_daughter",
    name: "Ethan's Architect Note",
    category: "student",
    fontFamily: "'Architects Daughter', cursive",
    gender: "male",
    sampleText: "Structure, geometry, and elegant curves."
  },
  {
    id: "sacramento",
    name: "Classic Grace (Sacramento)",
    category: "cursive",
    fontFamily: "'Sacramento', cursive",
    gender: "female",
    sampleText: "With graceful gestures and eternal style."
  },
  {
    id: "patrick_hand",
    name: "Patrick's Classwork",
    category: "student",
    fontFamily: "'Patrick Hand', cursive",
    gender: "male",
    sampleText: "Neat cursive strokes for daily school notes."
  },
  {
    id: "satisfy",
    name: "Victoria's Letter (Satisfy)",
    category: "cursive",
    fontFamily: "'Satisfy', cursive",
    gender: "female",
    sampleText: "Written from a quiet room with love."
  },
  {
    id: "gloria_hallelujah",
    name: "Sophia's Bold Journal",
    category: "student",
    fontFamily: "'Gloria Hallelujah', cursive",
    gender: "female",
    sampleText: "Daring ideas, quick scribbles, and fun projects!"
  },
  {
    id: "indie_flower",
    name: "Maya's Creative Flow",
    category: "artistic",
    fontFamily: "'Indie Flower', cursive",
    gender: "female",
    sampleText: "A carefree script that dances along the margins."
  },
  {
    id: "permanent_marker",
    name: "Jackson's Ink Marker",
    category: "artistic",
    fontFamily: "'Permanent Marker', cursive",
    gender: "male",
    sampleText: "Bold headlines, notice boards, and highlight markers."
  },
  {
    id: "amatic_sc",
    name: "Liam's Tall Hand (Amatic)",
    category: "student",
    fontFamily: "'Amatic SC', cursive",
    gender: "male",
    sampleText: "TALL CAPS WITH CASUAL INTENTIONS AND TALL SPACES."
  },
  {
    id: "shadows_into_light",
    name: "Elena's Diary",
    category: "female",
    fontFamily: "'Shadows Into Light', cursive",
    gender: "female",
    sampleText: "My personal thoughts and secrets kept safe in handwriting."
  },
  {
    id: "delius",
    name: "Lucas's Clean Script",
    category: "student",
    fontFamily: "'Delius', cursive",
    gender: "male",
    sampleText: "Readable notes with consistent margins and spacing."
  },
  {
    id: "reenie_beanie",
    name: "Aris's Ink Scratch",
    category: "cursive",
    fontFamily: "'Reenie Beanie', cursive",
    gender: "male",
    sampleText: "Quick draft written on a napkin with a leaky pen."
  },
  {
    id: "pangolin",
    name: "Emma's Rounded Notebook",
    category: "student",
    fontFamily: "'Pangolin', cursive",
    gender: "female",
    sampleText: "Soft, legible handwriting for biology assignments."
  },
  {
    id: "homemade_apple",
    name: "Grandma's Recipe Book",
    category: "cursive",
    fontFamily: "'Homemade Apple', cursive",
    gender: "female",
    sampleText: "Mix two cups of flour with a pinch of pure love."
  },
  {
    id: "just_another_hand",
    name: "Aaron's Quick Jot",
    category: "male",
    fontFamily: "'Just Another Hand', cursive",
    gender: "male",
    sampleText: "Running errands, grocery lists, and quick memos."
  },
  {
    id: "loved_by_the_king",
    name: "Noah's Raw Notes",
    category: "student",
    fontFamily: "'Loved by the King', cursive",
    gender: "male",
    sampleText: "Messy, honest, and filled with creative energy."
  },
  {
    id: "nothing_you_could_do",
    name: "Tyler's Scribbles",
    category: "male",
    fontFamily: "'Nothing You Could Do', cursive",
    gender: "male",
    sampleText: "Casual handwriting, free-spirited and highly natural."
  },
  {
    id: "covered_by_your_grace",
    name: "Caleb's Marker Draft",
    category: "male",
    fontFamily: "'Covered By Your Grace', cursive",
    gender: "male",
    sampleText: "Strong felt-tip writing with heavy brush lines."
  },
  {
    id: "gochi_hand",
    name: "Zoe's Pen Pal Script",
    category: "student",
    fontFamily: "'Gochi Hand', cursive",
    gender: "female",
    sampleText: "Warm handwriting ideal for long letters to friends."
  },
  {
    id: "marck_script",
    name: "Julia's Ink Quill",
    category: "cursive",
    fontFamily: "'Marck Script', cursive",
    gender: "female",
    sampleText: "Exquisite handwriting for certificates and letters."
  },
  {
    id: "bad_script",
    name: "Lily's Study Guide",
    category: "student",
    fontFamily: "'Bad Script', cursive",
    gender: "female",
    sampleText: "Fast writing compiled during a mid-term exam review."
  },
  {
    id: "alex_brush",
    name: "Evelyn's Wedding Invitation",
    category: "cursive",
    fontFamily: "'Alex Brush', cursive",
    gender: "female",
    sampleText: "You are cordially invited to celebrate our beautiful journey."
  },
  {
    id: "kalam",
    name: "Rahul's Bilingual (Hindi/English)",
    category: "student",
    fontFamily: "'Kalam', cursive",
    gender: "unspecified",
    sampleText: "नमस्ते! कलम से लिखना एक सुंदर अनुभव है। Writing is art."
  },
  {
    id: "courgette",
    name: "Victoria's Fountain Pen",
    category: "cursive",
    fontFamily: "'Courgette', cursive",
    gender: "female",
    sampleText: "The majestic flow of deep ink across premium vellum."
  },
  {
    id: "great_vibes",
    name: "Isabella's Royal Calligraphy",
    category: "cursive",
    fontFamily: "'Great Vibes', cursive",
    gender: "female",
    sampleText: "An exquisite legacy of handcrafting letters."
  },
  {
    id: "pacifico",
    name: "Leo's Retro Ink",
    category: "artistic",
    fontFamily: "'Pacifico', cursive",
    gender: "male",
    sampleText: "Bold script, full of rhythm, style and coastal vibes."
  },
  {
    id: "yellowtail",
    name: "Oliver's Vintage Sign",
    category: "artistic",
    fontFamily: "'Yellowtail', cursive",
    gender: "male",
    sampleText: "Classic sign-writing with high contrast and fast strokes."
  }
];

export const PAPER_TYPES: PaperType[] = [
  {
    id: "plain",
    name: "Plain White Paper",
    className: "paper-plain",
    description: "Crisp white, perfect for modern scanning and clean exports."
  },
  {
    id: "ruled",
    name: "Ruled College Paper",
    className: "paper-ruled",
    description: "Standard light grey lines, perfect for assignments."
  },
  {
    id: "notebook",
    name: "Classic School Notebook",
    className: "paper-notebook",
    description: "Ruled notebook with a pink vertical margin on the left side."
  },
  {
    id: "graph",
    name: "Graph Grid Paper",
    className: "paper-graph",
    description: "20px grid squares, great for math, logs, and diagrams."
  },
  {
    id: "exam_sheet",
    name: "Board Examination Sheet",
    className: "paper-exam_sheet",
    description: "Ruled with a double-blue margin block, authentic look."
  }
];

/**
 * Returns a CSS style object or class string to apply natural handwriting randomness.
 * Level goes from 0 (none) to 10 (high).
 */
export function getCharacterRandomStyles(char: string, index: number, level: number) {
  if (level <= 0 || char === " " || char === "\n") return {};

  // Seeded random based on index to ensure consistent render on re-renders
  const seed = (index * 137 + char.charCodeAt(0) * 19) % 100;
  
  // Max limits for rotation, scale, translate based on level
  const maxRotation = (level * 0.4); // max ~4deg at level 10
  const maxOffset = (level * 0.15);  // max ~1.5px at level 10
  const maxSpacing = (level * 0.05);  // max ~0.5px letter spacing variance

  const rot = ((seed % 21) - 10) / 10 * maxRotation; // -max to +max
  const dy = (((seed * 7) % 21) - 10) / 10 * maxOffset;
  const ls = (((seed * 11) % 15) - 7) / 10 * maxSpacing;

  return {
    "--rot": `${rot}deg`,
    "--dy": `${dy}px`,
    "--ls": `${ls}px`,
    display: "inline-block",
    transform: `rotate(${rot}deg) translateY(${dy}px)`,
    letterSpacing: `${ls}px`,
    transformOrigin: "center center"
  } as React.CSSProperties;
}
