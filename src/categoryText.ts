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

const translatedCategoryLabels: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  es: { "Alltag": "Vida diaria", "Reisen": "Viajes", "Kreativ": "Creatividad", "Abenteuer": "Aventura", "Freundschaft": "Amistad", "Party": "Fiesta", "Zukunft": "Futuro", "Fantasie": "Imaginación", "Ü18": "18+", "Caption": "Pie de foto", "Werbespruch": "Eslogan", "Mini-Geschichte": "Minihistoria", "Ausrede": "Excusa", "Schlagzeile": "Titular", "Titel": "Título", "Superkraft": "Superpoder", "Lob": "Elogio", "Dialog": "Diálogo", "Erfindung": "Invento", "Rollen": "Papeles", "Motto": "Lema", "Restaurant": "Restaurante", "Selfie": "Selfi", "Fundstück": "Objeto encontrado", "Farbjagd": "Búsqueda de color", "Stillleben": "Bodegón", "Nahaufnahme": "Primer plano", "Kritzelei": "Garabato", "Foto-Remix": "Remix de foto", "Ein Strich": "Un trazo", "Zwei Striche": "Dos trazos" },
  fr: { "Alltag": "Vie quotidienne", "Reisen": "Voyages", "Kreativ": "Créativité", "Abenteuer": "Aventure", "Freundschaft": "Amitié", "Party": "Soirée", "Zukunft": "Avenir", "Fantasie": "Imaginaire", "Ü18": "18+", "Caption": "Légende", "Werbespruch": "Slogan", "Mini-Geschichte": "Mini-histoire", "Ausrede": "Excuse", "Schlagzeile": "Titre", "Titel": "Titre", "Superkraft": "Superpouvoir", "Lob": "Compliment", "Dialog": "Dialogue", "Erfindung": "Invention", "Rollen": "Rôles", "Motto": "Devise", "Restaurant": "Restaurant", "Selfie": "Selfie", "Fundstück": "Objet trouvé", "Farbjagd": "Chasse aux couleurs", "Stillleben": "Nature morte", "Nahaufnahme": "Gros plan", "Kritzelei": "Gribouillage", "Foto-Remix": "Remix photo", "Ein Strich": "Un trait", "Zwei Striche": "Deux traits" },
  "pt-BR": { "Alltag": "Dia a dia", "Reisen": "Viagens", "Kreativ": "Criatividade", "Abenteuer": "Aventura", "Freundschaft": "Amizade", "Party": "Festa", "Zukunft": "Futuro", "Fantasie": "Imaginação", "Ü18": "18+", "Caption": "Legenda", "Werbespruch": "Slogan", "Mini-Geschichte": "Mini-história", "Ausrede": "Desculpa", "Schlagzeile": "Manchete", "Titel": "Título", "Superkraft": "Superpoder", "Lob": "Elogio", "Dialog": "Diálogo", "Erfindung": "Invenção", "Rollen": "Papéis", "Motto": "Lema", "Restaurant": "Restaurante", "Selfie": "Selfie", "Fundstück": "Objeto encontrado", "Farbjagd": "Caça às cores", "Stillleben": "Natureza-morta", "Nahaufnahme": "Close-up", "Kritzelei": "Rabisco", "Foto-Remix": "Remix de foto", "Ein Strich": "Um traço", "Zwei Striche": "Dois traços" }
};

export function localizeCategory(category: string, language: SupportedLanguage): string {
  return language === "en" ? englishCategoryLabels[category] ?? category : language === "de" ? category : translatedCategoryLabels[language][category] ?? category;
}
