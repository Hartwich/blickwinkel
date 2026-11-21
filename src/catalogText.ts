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
  },
  es: { displayName: "Perspectivas", description: "Voten en secreto, escriban respuestas breves, tomen fotos y dibujen. ¿Cuánto se conocen?", lobbySetup: { title: "Configurar Perspectivas", fields: { adultContent: { label: "18+", description: "Añade preguntas y retos de texto sobre coqueteo, sexo y vida nocturna." } } }, visual: { eyebrow: "Historias de fiesta" } },
  fr: { displayName: "Perspectives", description: "Votez en secret, écrivez de courtes réponses, prenez des photos et dessinez. Vous vous connaissez bien ?", lobbySetup: { title: "Configurer Perspectives", fields: { adultContent: { label: "18+", description: "Ajoute des questions et des défis écrits sur la drague, le sexe et les sorties." } } }, visual: { eyebrow: "Histoires de soirée" } },
  "pt-BR": { displayName: "Perspectivas", description: "Votem em segredo, escrevam respostas curtas, tirem fotos e desenhem. Quanto vocês se conhecem?", lobbySetup: { title: "Configurar Perspectivas", fields: { adultContent: { label: "18+", description: "Adiciona perguntas e desafios de texto sobre paquera, sexo e vida noturna." } } }, visual: { eyebrow: "Histórias de festa" } }
} as const satisfies LocalizedGameTextMap;
