import { localizeCategory } from "./categoryText.js";
import type { SupportedLanguage } from "@open-party-lab/game-core";

export type CreativeTask = {
  id: string;
  kind: "text" | "photo" | "draw";
  category: string;
  prompt: string;
  maxStrokes?: 1 | 2;
  useOtherAvatar?: boolean;
  useOwnAvatar?: boolean;
  requirePhoto?: boolean;
  useRoundPhoto?: boolean;
  adultOnly?: boolean;
};

type TaskRow = readonly [CreativeTask["kind"], string, string, string, string];
const ownAvatarIds = new Set(["draw-crown", "draw-comic", "draw-weather", "draw-speech"]);
const photoRemixIds = new Set(["draw-eyes", "draw-map", "draw-cape", "draw-climber"]);

// Each pair is authored for this game; keep ids language independent so rounds
// remain stable when a room changes its display language.
const rows: readonly TaskRow[] = [
  ["text", "Caption", "Schreibt eine Bildunterschrift für den Moment, in dem die Gruppe merkt, dass niemand den Weg kennt.", "Write a caption for the moment the group realizes nobody knows the way.", "text-way"],
  ["text", "Caption", "Erfindet einen dramatischen Filmtitel für euren letzten gemeinsamen Snack.", "Invent a dramatic movie title for your last shared snack.", "text-snack-movie"],
  ["text", "Werbespruch", "Schreibt einen Werbespruch für die erstaunlichste Fähigkeit eurer Gruppe.", "Write an advert slogan for your group's most surprising talent.", "text-group-slogan"],
  ["text", "Mini-Geschichte", "Beschreibt in einem Satz, wie ein völlig normaler Dienstag zum Abenteuer wurde.", "In one sentence, describe how a perfectly ordinary Tuesday became an adventure.", "text-tuesday"],
  ["text", "Caption", "Gebt dem unsichtbaren Haustier der Gruppe einen Namen und eine kurze Charakterbeschreibung.", "Name the group's imaginary pet and give it a tiny character description.", "text-imaginary-pet"],
  ["text", "Ausrede", "Erfindet eine möglichst charmante Ausrede dafür, warum ihr fünf Minuten zu spät seid.", "Invent the most charming excuse for being five minutes late.", "text-late-excuse"],
  ["text", "Schlagzeile", "Schreibt eine harmlose Zeitungsüberschrift über das größte Talent am Tisch.", "Write a harmless newspaper headline about the biggest talent at the table.", "text-headline"],
  ["text", "Fantasie", "Welchen völlig unnötigen Feiertag sollte eure Gruppe einführen? Ein Satz genügt.", "What completely unnecessary holiday should your group invent? One sentence is enough.", "text-holiday"],
  ["text", "Caption", "Vertont die Gedanken einer Zimmerpflanze, die eure Gruppe beobachtet.", "Write the thoughts of a houseplant watching your group.", "text-plant"],
  ["text", "Titel", "Findet einen Buchtitel für die chaotischste gemeinsame Erinnerung.", "Find a book title for your most chaotic shared memory.", "text-memory-book"],
  ["text", "Superkraft", "Welche winzige, völlig nutzlose Superkraft würde einer Person am Tisch heute helfen?", "What tiny, completely useless superpower would help someone at the table today?", "text-tiny-power"],
  ["text", "Lob", "Schreibt einer Person am Tisch ein übertrieben feierliches Lob für etwas Alltägliches.", "Give someone at the table an absurdly grand compliment for something ordinary.", "text-grand-compliment"],
  ["text", "Dialog", "Schreibt den ersten Satz eines Gesprächs zwischen zwei Socken nach einer langen Reise.", "Write the opening line of a conversation between two socks after a long journey.", "text-socks"],
  ["text", "Caption", "Was wäre der Untertitel eines Gruppenfotos, auf dem alle in verschiedene Richtungen schauen?", "What would be the subtitle of a group photo where everyone looks a different way?", "text-photo-subtitle"],
  ["text", "Erfindung", "Erfindet ein Gerät, das euren Spieleabend einfacher macht, aber ein kleines Problem löst.", "Invent a gadget that makes game night easier by solving one very small problem.", "text-gadget"],
  ["text", "Rollen", "Welche überraschende Nebenrolle hätte eine Person am Tisch in einem Weltraumfilm?", "What surprising supporting role would someone at the table have in a space movie?", "text-space-role"],
  ["text", "Motto", "Formuliert ein kurzes Motto für einen Tag, an dem alles ein bisschen schiefgeht.", "Write a short motto for a day when everything goes slightly wrong.", "text-motto"],
  ["text", "Restaurant", "Gebt einem imaginären Restaurant der Gruppe einen Namen und sein seltsamstes Gericht.", "Name your group's imaginary restaurant and its strangest dish.", "text-restaurant"],
  ["text", "Caption", "Beschreibt in einem Satz, wie ein sehr höflicher Roboter euren Spieleabend zusammenfassen würde.", "In one sentence, describe how a very polite robot would recap your game night.", "text-robot"],

  ["photo", "Selfie", "Macht ein freundliches Selfie mit eurem besten Überraschungsgesicht.", "Take a friendly selfie with your best surprised expression.", "photo-surprise"],
  ["photo", "Fundstück", "Fotografiert einen Gegenstand in Reichweite, der heute schon nützlich war.", "Photograph an object within reach that has already been useful today.", "photo-useful"],
  ["photo", "Farbjagd", "Findet und fotografiert etwas in eurer Nähe, das eure Lieblingsfarbe hat.", "Find and photograph something nearby in your favourite colour.", "photo-colour"],
  ["photo", "Stillleben", "Arrangiert zwei harmlose Alltagsgegenstände wie ein Museumskunstwerk und fotografiert sie.", "Arrange two harmless everyday objects like museum art and take a photo.", "photo-museum"],
  ["photo", "Selfie", "Macht ein Selfie, auf dem ihr so tut, als hättet ihr gerade eine sehr gute Idee.", "Take a selfie pretending you just had a brilliant idea.", "photo-idea"],
  ["photo", "Nahaufnahme", "Fotografiert ein interessantes Muster oder eine Textur direkt um euch herum.", "Photograph an interesting pattern or texture right around you.", "photo-texture"],
  ["photo", "Fundstück", "Macht ein Foto von einem Gegenstand, der wie der Anfang einer Geschichte aussieht.", "Take a photo of an object that looks like the start of a story.", "photo-story-object"],
  ["photo", "Selfie", "Macht ein fröhliches Selfie mit einer Pose wie auf einem Albumcover.", "Take a cheerful selfie in a pose that belongs on an album cover.", "photo-album"],
  ["photo", "Farbjagd", "Fotografiert drei Dinge in eurer Nähe, die zusammen eine schöne Farbkombination ergeben.", "Photograph three nearby things that make a pleasing colour combination.", "photo-palette"],
  ["photo", "Stillleben", "Baut aus einem Gegenstand in Reichweite eine winzige Bühne und fotografiert sie.", "Turn an object within reach into a tiny stage and photograph it.", "photo-stage"],
  ["photo", "Selfie", "Macht ein Selfie mit dem Gesichtsausdruck: ‚Ich habe den geheimen Knopf gefunden.‘", "Take a selfie with the expression: 'I found the secret button.'", "photo-button"],
  ["photo", "Fundstück", "Fotografiert etwas Kleines in Reichweite, das ihr gern einem Außerirdischen zeigen würdet.", "Photograph something small within reach that you would show an alien.", "photo-alien"],

  ["draw", "Kritzelei", "Zeichnet eurem Selfie eine winzige Krone und einen passenden Fantasie-Titel.", "Draw a tiny crown and a fitting imaginary title over your selfie.", "draw-crown"],
  ["draw", "Kritzelei", "Macht aus einem Selfie eine freundliche Comicfigur mit zwei einfachen Linien.", "Turn a selfie into a friendly comic character using just a couple of simple lines.", "draw-comic"],
  ["draw", "Foto-Remix", "Verpasst einem Gegenstand auf eurem Foto ein Paar lustige Augen.", "Give an object in your photo a pair of funny eyes.", "draw-eyes"],
  ["draw", "Kritzelei", "Zeichnet auf eine leere Fläche eine winzige Insel mit einem sehr gemütlichen Haus.", "On a blank canvas, draw a tiny island with a very cosy house.", "draw-island"],
  ["draw", "Foto-Remix", "Zeichnet eine gestrichelte Schatzkarte über euer Foto und markiert den Schatz.", "Draw a dotted treasure map over your photo and mark the treasure.", "draw-map"],
  ["draw", "Kritzelei", "Erfindet auf einer leeren Fläche ein Maskottchen für euren Spieleabend.", "Invent a mascot for game night on a blank canvas.", "draw-mascot"],
  ["draw", "Foto-Remix", "Gebt einem Gegenstand auf eurem Foto einen Umhang und eine Superheldenpose.", "Give an object in your photo a cape and a superhero pose.", "draw-cape"],
  ["draw", "Kritzelei", "Zeichnet ein Fantasie-Wetter-Symbol über euer Selfie: Was für ein Tag seid ihr?", "Draw an imaginary weather symbol over your selfie: what kind of day are you?", "draw-weather"],
  ["draw", "Foto-Remix", "Lasst auf eurem Foto eine kleine Figur an einem Gegenstand hochklettern.", "Add a tiny character climbing an object in your photo.", "draw-climber"],
  ["draw", "Foto-Remix", "Ihr bekommt ein Foto aus einer früheren Fotoaufgabe. Macht daraus mit eurer Zeichnung eine Szene aus einem Science-Fiction-Film.", "You receive a photo from an earlier photo task. Draw over it to turn it into a science-fiction movie scene.", "draw-replay-scifi"],
  ["draw", "Foto-Remix", "Ergänzt auf dem zugewiesenen Foto einen winzigen Gast, der dort eigentlich nichts zu suchen hat.", "Add a tiny visitor who does not belong in the photo you have been given.", "draw-replay-visitor"],
  ["draw", "Foto-Remix", "Verwandelt das zugewiesene Foto mit eurer Zeichnung in eine völlig übertriebene Party.", "Draw over the photo you have been given to turn it into a wildly over-the-top party.", "draw-replay-party"],
  ["draw", "Foto-Remix", "Macht aus dem zugewiesenen Foto ein Plakat für ein erfundenes Abenteuer.", "Turn the photo you have been given into a poster for an imaginary adventure.", "draw-replay-poster"],
  ["draw", "Foto-Remix", "Zeichnet in das zugewiesene Foto ein geheimes Portal und zeigt, was dahinter wartet.", "Draw a secret portal in the photo you have been given and show what is waiting beyond it.", "draw-replay-portal"],
  ["draw", "Kritzelei", "Zeichnet auf einer leeren Fläche ein Raumschiff, das von einem Snack angetrieben wird.", "On a blank canvas, draw a spaceship powered by a snack.", "draw-snackship"],
  ["draw", "Foto-Remix", "Malt eurem Selfie eine Sprechblase mit einem kurzen, freundlichen Satz.", "Add a speech bubble with a short, friendly line to your selfie.", "draw-speech"],
  ["draw", "Kritzelei", "Zeichnet ein neues Fantasie-Logo für eure Gruppe, nur aus Formen und Linien.", "Draw a new imaginary logo for your group using only shapes and lines.", "draw-logo"],
  ["draw", "Foto-Remix", "Ihr bekommt das Selfie einer anderen Person. Verwandelt es mit einer Zeichnung in eine Filmfigur.", "You get another player's selfie. Turn it into a movie character with a drawing.", "draw-other-selfie"],
  ["draw", "Foto-Remix", "Verwandelt das Charakterselfie einer anderen Person in eine Weltraumforscherin oder einen Weltraumforscher.", "Turn another player's character selfie into a space explorer.", "draw-other-space"],
  ["draw", "Foto-Remix", "Macht aus dem Charakterselfie einer anderen Person den Star eines fantasievollen Albumcovers.", "Turn another player's character selfie into the star of an imaginary album cover.", "draw-other-album"],
  ["draw", "Foto-Remix", "Verpasst dem Charakterselfie einer anderen Person einen Detektiv-Look für einen rätselhaften Fall.", "Give another player's character selfie a detective look for a mysterious case.", "draw-other-detective"],
  ["draw", "Foto-Remix", "Gestaltet das Charakterselfie einer anderen Person als Heldin oder Held eines selbst erfundenen Spiels.", "Redesign another player's character selfie as the hero of a game you invent.", "draw-other-game-hero"],
  ["draw", "Foto-Remix", "Macht aus dem Charakterselfie einer anderen Person eine Figur aus einem verrückten Märchen.", "Turn another player's character selfie into a character from a silly fairy tale.", "draw-other-fairy-tale"],
  ["draw", "Foto-Remix", "Verwandelt das Charakterselfie einer anderen Person in eine Zeitreisende oder einen Zeitreisenden.", "Turn another player's character selfie into a time traveller.", "draw-other-time-travel"],
  ["draw", "Foto-Remix", "Gestaltet euer Charakterselfie als Entdeckerin oder Entdecker eines Fantasieorts.", "Redesign your own character selfie as the explorer of an imaginary place.", "draw-own-explorer"],
  ["draw", "Foto-Remix", "Macht aus eurem Charakterselfie ein farbenfrohes Plakat für einen erfundenen Feiertag.", "Turn your own character selfie into a colourful poster for an invented holiday.", "draw-own-holiday"],
  ["draw", "Foto-Remix", "Verwandelt euer Charakterselfie in das Maskottchen eures Spieleabends.", "Turn your own character selfie into your game night's mascot.", "draw-own-mascot"],
  ["draw", "Foto-Remix", "Gestaltet euer Charakterselfie als Kapitänin oder Kapitän eines fliegenden Schiffs.", "Redesign your own character selfie as the captain of a flying ship.", "draw-own-captain"],
  ["draw", "Foto-Remix", "Macht aus eurem Charakterselfie eine Figur auf einer fantasievollen Sammelkarte.", "Turn your own character selfie into a character on an imaginary trading card.", "draw-own-card"],
  ["draw", "Foto-Remix", "Gestaltet euer Charakterselfie als Wetterfee oder Wetterzauberer mit eigenem Wettersymbol.", "Redesign your own character selfie as a weather wizard with a unique weather symbol.", "draw-own-weather"],
  ["draw", "Ein Strich", "Zeichnet mit genau einem Strich ein völlig neues Haustier für eure Gruppe.", "Draw a brand-new group pet using exactly one stroke.", "draw-one-stroke"],
  ["draw", "Zwei Striche", "Zeichnet mit höchstens zwei Strichen eine lustige neue Frisur.", "Draw a funny new hairstyle using at most two strokes.", "draw-two-strokes"],
];

const adultRows: readonly TaskRow[] = [
  ["text", "Ü18", "Erfindet den schlechtesten Dirty-Talk-Satz, der wie eine Bedienungsanleitung klingt.", "Invent the worst dirty-talk line that sounds like an instruction manual.", "text-adult-manual"],
  ["text", "Ü18", "Schreibt eine völlig übertriebene Fünf-Sterne-Bewertung für einen One-Night-Stand.", "Write a wildly over-the-top five-star review of a one-night stand.", "text-adult-review"],
  ["text", "Ü18", "Gebt einem Sexspielzeug einen Namen, als wäre es ein neues Küchengerät.", "Name a sex toy as if it were a new kitchen appliance.", "text-adult-gadget"],
  ["text", "Ü18", "Welche Ausrede liefert eine Person, deren Handschellen sich nach dem Date nicht mehr öffnen lassen?", "What excuse does someone give when their handcuffs will not open after a date?", "text-adult-handcuffs"],
  ["text", "Ü18", "Schreibt den Werbespruch für ein Kondom mit einer völlig unnötigen Zusatzfunktion.", "Write a slogan for a condom with a completely unnecessary extra feature.", "text-adult-condom"],
  ["text", "Ü18", "Erfindet einen peinlichen Betreff für eine dienstliche E-Mail, die versehentlich zum Sexting wird.", "Invent an embarrassing subject line for a work email that accidentally turns into sexting.", "text-adult-email"]
];

const translatedTasks: Readonly<Record<string, Readonly<Record<"es" | "fr" | "pt-BR", string>>>> = {
  "text-way": { es: "Escriban un pie de foto para el momento en que el grupo descubre que nadie sabe el camino.", fr: "Écrivez une légende pour le moment où le groupe réalise que personne ne connaît le chemin.", "pt-BR": "Criem uma legenda para a hora em que a galera percebe que ninguém sabe o caminho." },
  "text-snack-movie": { es: "Inventen un título dramático de película para el último bocadillo que compartieron.", fr: "Inventez un titre de film dramatique pour votre dernier snack partagé.", "pt-BR": "Inventem um título dramático de filme para o último petisco que dividiram." },
  "text-group-slogan": { es: "Escriban un eslogan para la habilidad más sorprendente de su grupo.", fr: "Écrivez un slogan pour le talent le plus surprenant de votre groupe.", "pt-BR": "Criem um slogan para a habilidade mais surpreendente da galera." },
  "text-tuesday": { es: "En una frase, cuenten cómo un martes normal se convirtió en una aventura.", fr: "En une phrase, racontez comment un mardi ordinaire est devenu une aventure.", "pt-BR": "Em uma frase, contem como uma terça-feira comum virou uma aventura." },
  "text-imaginary-pet": { es: "Pónganle nombre a la mascota imaginaria del grupo y descríbanla brevemente.", fr: "Donnez un nom à l’animal imaginaire du groupe et décrivez-le brièvement.", "pt-BR": "Deem um nome para o bichinho imaginário da galera e descrevam sua personalidade." },
  "text-late-excuse": { es: "Inventen la excusa más encantadora para llegar cinco minutos tarde.", fr: "Inventez l’excuse la plus charmante pour avoir cinq minutes de retard.", "pt-BR": "Inventem uma desculpa bem charmosa para chegar cinco minutos atrasados." },
  "text-holiday": { es: "¿Qué festividad totalmente innecesaria debería inventar el grupo? Basta una frase.", fr: "Quelle fête complètement inutile votre groupe devrait-il inventer ? Une phrase suffit.", "pt-BR": "Que feriado totalmente desnecessário a galera deveria inventar? Uma frase basta." },
  "photo-surprise": { es: "Tómense una selfi amistosa con su mejor cara de sorpresa.", fr: "Prenez un selfie sympa avec votre meilleure expression de surprise.", "pt-BR": "Tirem uma selfie divertida com a melhor cara de surpresa." },
  "photo-useful": { es: "Fotografíen un objeto cercano que ya haya sido útil hoy.", fr: "Photographiez un objet à portée de main qui vous a déjà servi aujourd’hui.", "pt-BR": "Fotografem um objeto por perto que já tenha sido útil hoje." },
  "photo-colour": { es: "Busquen y fotografíen algo cercano de su color favorito.", fr: "Trouvez et photographiez quelque chose à proximité de votre couleur préférée.", "pt-BR": "Encontrem e fotografem algo por perto da sua cor favorita." },
  "photo-museum": { es: "Coloquen dos objetos cotidianos e inofensivos como una obra de museo y tómenles una foto.", fr: "Disposez deux objets du quotidien sans danger comme une œuvre de musée, puis photographiez-les.", "pt-BR": "Organizem dois objetos comuns e inofensivos como uma obra de museu e tirem uma foto." },
  "draw-one-stroke": { es: "Dibujen una mascota nueva para el grupo usando exactamente un trazo.", fr: "Dessinez un nouvel animal de compagnie pour le groupe en un seul trait.", "pt-BR": "Desenhem um bichinho novo para a galera usando exatamente um traço." },
  "draw-two-strokes": { es: "Dibujen un peinado nuevo y gracioso usando como máximo dos trazos.", fr: "Dessinez une nouvelle coiffure amusante en deux traits maximum.", "pt-BR": "Desenhem um penteado novo e engraçado usando no máximo dois traços." },
  "text-adult-manual": { es: "Inventen la peor frase de charla sexual que suene como un manual de instrucciones.", fr: "Inventez la pire phrase de drague sexuelle qui ressemble à un mode d’emploi.", "pt-BR": "Inventem a pior frase de sacanagem que pareça um manual de instruções." },
  "text-adult-review": { es: "Escriban una reseña de cinco estrellas exageradísima para una aventura de una noche.", fr: "Écrivez un avis cinq étoiles complètement excessif sur une aventure d’un soir.", "pt-BR": "Escrevam uma avaliação cinco estrelas exageradíssima para um caso de uma noite." },
  "text-adult-gadget": { es: "Pónganle un nombre a un juguete sexual como si fuera un electrodoméstico nuevo.", fr: "Donnez à un sextoy un nom qui pourrait être celui d’un nouvel appareil de cuisine.", "pt-BR": "Deem um nome para um brinquedo sexual como se fosse um eletrodoméstico novo." },
  "text-adult-condom": { es: "Escriban el eslogan para un condón con una función adicional totalmente innecesaria.", fr: "Écrivez le slogan d’un préservatif avec une option supplémentaire complètement inutile.", "pt-BR": "Criem o slogan de uma camisinha com um recurso extra totalmente desnecessário." },
  "text-adult-email": { es: "Inventen un asunto vergonzoso para un correo de trabajo que se convierte por error en sexting.", fr: "Inventez un objet gênant pour un courriel professionnel qui devient du sexting par erreur.", "pt-BR": "Inventem um assunto constrangedor para um e-mail de trabalho que vira sexting por engano." }
};

export function getCreativeTasks(language: SupportedLanguage, includeAdult = false): CreativeTask[] {
  return [...rows, ...(includeAdult ? adultRows : [])].flatMap(([kind, category, de, en, id]) => {
    const prompt = language === "en" ? en : language === "de" ? de : translatedTasks[id]?.[language];
    if (!prompt) return [];
    return [{
    id,
    kind,
    category: localizeCategory(category, language),
    prompt,
    ...(id === "draw-one-stroke" ? { maxStrokes: 1 as const } : {}),
    ...(id === "draw-two-strokes" ? { maxStrokes: 2 as const } : {}),
    ...(id.startsWith("draw-other-") ? { useOtherAvatar: true } : {}),
    ...(id.startsWith("draw-own-") || ownAvatarIds.has(id) ? { useOwnAvatar: true } : {}),
    ...(photoRemixIds.has(id) ? { requirePhoto: true } : {}),
    ...(id.startsWith("draw-replay-") ? { requirePhoto: true, useRoundPhoto: true } : {}),
    ...(id.startsWith("text-adult-") ? { adultOnly: true } : {}),
  }];
  });
}
