import type { LocalizedGameTextMap } from "@open-party-lab/game-core";

export const blickwinkelText = {
  "de": {
    "displayName": "Blickwinkel",
    "description": "Stimmt geheim ab, schreibt kurze Antworten, macht Fotos und zeichnet. Wie gut kennt ihr euch?",
    "lobbySetup": {
      "title": "Blickwinkel einrichten",
      "fields": {
        "adultContent": {
          "label": "Ü18",
          "description": "Zusätzliche Fragen und Textaufgaben über Flirts, Sex und Nachtleben."
        }
      }
    },
    "visual": {
      "eyebrow": "Partygeschichten"
    }
  },
  "en": {
    "displayName": "Perspectives",
    "description": "Vote in secret, write short answers, take photos and draw. How well do you know one another?",
    "lobbySetup": {
      "title": "Set up Perspectives",
      "fields": {
        "adultContent": {
          "label": "18+",
          "description": "Add questions and text tasks about flirting, sex and nightlife."
        }
      }
    },
    "visual": {
      "eyebrow": "Party stories"
    }
  }
} as const satisfies LocalizedGameTextMap;
