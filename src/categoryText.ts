import type { SupportedLanguage } from "@open-party-lab/game-core";

const englishCategoryLabels: Readonly<Record<string, string>> = {
  "Alltag": "Everyday life",
  "Reisen": "Travel",
  "Kreativ": "Creativity",
  "Abenteuer": "Adventure",
  "Freundschaft": "Friendship",
  "Party": "Party",
  "Zukunft": "Future",
  "Fantasie": "Imagination",
  "Ü18": "18+",
  "Caption": "Caption",
  "Werbespruch": "Slogan",
  "Mini-Geschichte": "Mini story",
  "Ausrede": "Excuse",
  "Schlagzeile": "Headline",
  "Titel": "Title",
  "Superkraft": "Superpower",
  "Lob": "Compliment",
  "Dialog": "Dialogue",
  "Erfindung": "Invention",
  "Rollen": "Roles",
  "Motto": "Motto",
  "Restaurant": "Restaurant",
  "Selfie": "Selfie",
  "Fundstück": "Found object",
  "Farbjagd": "Colour hunt",
  "Stillleben": "Still life",
  "Nahaufnahme": "Close-up",
  "Kritzelei": "Doodle",
  "Foto-Remix": "Photo remix",
  "Ein Strich": "One stroke",
  "Zwei Striche": "Two strokes"
};

export function localizeCategory(category: string, language: SupportedLanguage): string {
  return language === "en" ? englishCategoryLabels[category] ?? category : category;
}
