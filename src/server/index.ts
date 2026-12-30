import {
  createBaseRoundState,
  roundPhaseDurations,
  transitionRoundState,
  type ScoreEntry,
  type ServerGame,
  type ServerGameContext,
  type SupportedLanguage
} from "@open-party-lab/game-core";
import { blickwinkelManifest } from "../manifest.js";
import { getCreativeTasks } from "../creativeContent.js";
import { getBlickwinkelQuestions } from "../questions.js";
import type {
  BlickwinkelControllerState,
  BlickwinkelEntry,
  BlickwinkelInput,
  BlickwinkelPublicState,
  BlickwinkelRound,
  BlickwinkelState,
  BlickwinkelTaskKind
} from "../protocol.js";

const localized = (language: SupportedLanguage, de: string, en: string, es: string, fr: string, ptBR: string) =>
  ({ de, en, es, fr, "pt-BR": ptBR })[language];

const roundKinds: readonly BlickwinkelTaskKind[] = [
  "pick", "text", "photo", "draw", "pick", "draw", "text", "pick", "photo", "draw", "pick", "draw"
];
const submitMs: Record<BlickwinkelTaskKind, number> = {
  pick: 25_000,
  text: 70_000,
  photo: 120_000,
  draw: 150_000
};
const showcaseMs = 3_600;
const galleryMs = 7_000;
const winnerMs = 3_600;
const scoreboardMs = 7_000;
const countdownMs = 3_000;
const maxMediaChars = 85_000;
const jpegDataUrl = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/;

function validMedia(media: unknown): media is string {
  if (typeof media !== "string" || media.length > maxMediaChars || !jpegDataUrl.test(media)) return false;
  const bytes = Buffer.from(media.slice("data:image/jpeg;base64,".length), "base64");
  return bytes.length >= 200 && bytes.length <= 64_000 &&
    bytes[0] === 0xff && bytes[1] === 0xd8 &&
    bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
}

function shuffle<T>(values: readonly T[], seed: number): T[] {
  const result = [...values];
  let state = (seed >>> 0) || 0x9e3779b9;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const target = (state >>> 0) % (index + 1);
    [result[index], result[target]] = [result[target]!, result[index]!];
  }
  return result;
}

function chooseRounds(context: ServerGameContext): BlickwinkelRound[] {
  const seed = context.now + context.roundNumber * 7919;
  const adultEnabled = context.roomSettings.blickwinkelAdultContent === "on";
  const tasks = getCreativeTasks(context.language, adultEnabled);
  const questions = getBlickwinkelQuestions(context.language, adultEnabled);
  const adultPicks = shuffle(questions.filter((task) => task.adultOnly), seed + 7);
  const adultTexts = shuffle(tasks.filter((task) => task.adultOnly && task.kind === "text"), seed + 8);
  const pools: Record<BlickwinkelTaskKind, BlickwinkelRound[]> = {
    pick: shuffle(questions.filter((task) => !task.adultOnly), seed),
    text: shuffle(tasks.filter((task) => task.kind === "text" && !task.adultOnly), seed + 1),
    photo: shuffle(tasks.filter((task) => task.kind === "photo"), seed + 2),
    draw: shuffle(tasks.filter((task) => task.kind === "draw" && task.requirePhoto && !task.useRoundPhoto), seed + 3)
  };
  const otherAvatarDraws = shuffle(tasks.filter((task) => task.useOtherAvatar), seed + 4);
  const ownAvatarDraws = shuffle(tasks.filter((task) => task.useOwnAvatar), seed + 5);
  const limitedDraws = shuffle(tasks.filter((task) => task.maxStrokes), seed + 6);
  let drawIndex = 0;
  let pickIndex = 0;
  let textIndex = 0;
  return roundKinds.map((kind) => {
    if (kind === "pick") {
      pickIndex += 1;
      return adultEnabled && pickIndex <= 2 ? adultPicks.shift() : pools.pick.shift();
    }
    if (kind === "text") {
      textIndex += 1;
      return adultEnabled && textIndex === 1 ? adultTexts.shift() : pools.text.shift();
    }
    if (kind !== "draw") return pools[kind].shift();
    drawIndex += 1;
    if (drawIndex === 1) return (context.players.length > 1 ? otherAvatarDraws : ownAvatarDraws).shift();
    if (drawIndex === 2) return ownAvatarDraws.shift();
    if (drawIndex === 3) return pools.draw.shift();
    return limitedDraws.shift();
  }).filter((round): round is BlickwinkelRound => Boolean(round));
}

function avatarTargets(round: BlickwinkelRound, players: ServerGameContext["players"]): Record<string, string> {
  if (!round.useOtherAvatar && !round.useOwnAvatar) return {};
  return Object.fromEntries(players.map((player, index) => [
    player.id,
    round.useOtherAvatar ? players[(index + 1) % players.length]?.id ?? player.id : player.id
  ]));
}

function assignCompletedPhotos(state: BlickwinkelState, context: ServerGameContext): Record<string, string> {
  // Only complete photo tasks supply this pool. Late joiners must also have a photo.
  if (!context.players.length || context.players.some(({ id }) => !validMedia(state.completedPhotosByPlayer[id]))) return {};
  const players = shuffle(context.players, context.now + state.roundIndex * 101);
  // A shuffled cycle uses each photo exactly once, with no self-assignment except solo.
  return Object.fromEntries(players.map(({ id }, index) => [
    id, state.completedPhotosByPlayer[players[(index + 1) % players.length]!.id]!
  ]));
}

function isKnownPlayer(context: ServerGameContext, playerId: string): boolean {
  return context.players.some((player) => player.id === playerId);
}

function hasSubmitted(record: Record<string, string>, playerId: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, playerId);
}

function winnerScores(context: ServerGameContext, playerIds: string[]): Record<string, number> {
  const winners = new Set(playerIds.filter((id) => isKnownPlayer(context, id)));
  const points = winners.size ? Math.max(1, Math.round(5 / winners.size)) : 0;
  return Object.fromEntries(context.players.map(({ id }) => [id, winners.has(id) ? points : 0]));
}

function stageState(state: BlickwinkelState, stage: BlickwinkelState["stage"], context: ServerGameContext, durationMs: number | null): BlickwinkelState {
  return {
    ...state,
    stage,
    finishAt: durationMs === null ? null : context.now + durationMs,
    phaseStartedAt: context.now,
    phaseEndsAt: durationMs === null ? null : context.now + durationMs,
    updatedAt: context.now
  };
}

function showScoreboard(
  state: BlickwinkelState,
  context: ServerGameContext,
  entries: BlickwinkelEntry[],
  winnerIds: string[],
  deltas: Record<string, number>
): BlickwinkelState {
  const totals = { ...state.totals };
  for (const [playerId, delta] of Object.entries(deltas)) {
    totals[playerId] = (totals[playerId] ?? 0) + delta;
  }
  return stageState({
    ...state,
    entries,
    winnerIds,
    roundScores: deltas,
    totals,
    submittedCount: Object.keys(state.ballotsByPlayer).length || Object.keys(state.submissionsByPlayer).length,
    message: localized(context.language, "Das ist der aktuelle Punktestand.", "Here are the current scores.", "Este es el marcador actual.", "Voici le classement actuel.", "Este é o placar atual.")
  }, "scoreboard", context, scoreboardMs);
}

function revealPick(state: BlickwinkelState, context: ServerGameContext): BlickwinkelState {
  const counts: Record<string, number> = Object.fromEntries(context.players.map(({ id }) => [id, 0]));
  for (const targetId of Object.values(state.submissionsByPlayer)) {
    if (targetId in counts) counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  const most = Math.max(0, ...Object.values(counts));
  const winnerIds = most > 0 ? Object.keys(counts).filter((id) => counts[id] === most) : [];
  const deltas = winnerScores(context, winnerIds);
  const names = new Map(context.players.map(({ id, name }) => [id, name]));
  const entries: BlickwinkelEntry[] = Object.entries(state.submissionsByPlayer).map(([authorId, targetId], index) => ({
    id: `pick-${index}`, label: String.fromCharCode(65 + index),
    authorId, authorName: names.get(authorId) ?? "?", text: names.get(targetId) ?? "?", votes: counts[targetId] ?? 0
  }));
  return stageState({ ...state, entries, winnerIds, roundScores: deltas, totals: Object.fromEntries(
    context.players.map(({ id }) => [id, (state.totals[id] ?? 0) + (deltas[id] ?? 0)])
  ), showcaseIndex: 0 }, "showcase", context, entries.length ? showcaseMs : galleryMs);
}

function prepareCreativeShowcase(state: BlickwinkelState, context: ServerGameContext): BlickwinkelState {
  const authors = shuffle(context.players.filter(({ id }) => hasSubmitted(state.submissionsByPlayer, id)),
    context.now + state.roundIndex * 101);
  const ownerById: Record<string, string> = {};
  const entries: BlickwinkelEntry[] = authors.map((author, index) => {
    const id = `entry-${state.roundIndex}-${index + 1}`;
    ownerById[id] = author.id;
    const content = state.submissionsByPlayer[author.id] ?? "";
    return {
      id,
      label: String.fromCharCode(65 + index),
      authorId: author.id,
      authorName: author.name,
      ...(state.round?.kind === "text" ? { text: content } : { media: content })
    };
  });
  const next: BlickwinkelState = {
    ...state,
    entries,
    entryOwnerById: ownerById,
    ballotsByPlayer: {},
    submittedCount: 0,
    showcaseIndex: 0,
    message: localized(context.language, "Seht euch jede Einsendung auf dem Hauptbildschirm an.", "Watch every entry on the shared screen.", "Miren cada respuesta en la pantalla compartida.", "Regardez chaque réponse sur l’écran partagé.", "Acompanhem cada resposta na tela compartilhada.")
  };
  return stageState(next, entries.length ? "showcase" : "gallery", context, entries.length ? showcaseMs : galleryMs);
}

function revealCreative(state: BlickwinkelState, context: ServerGameContext): BlickwinkelState {
  const counts: Record<string, number> = Object.fromEntries(state.entries.map(({ id }) => [id, 0]));
  for (const entryId of Object.values(state.ballotsByPlayer)) {
    if (entryId in counts) counts[entryId] = (counts[entryId] ?? 0) + 1;
  }
  const most = Math.max(0, ...Object.values(counts));
  const winnerIds = state.entries.length === 1
    ? [state.entries[0]!.id]
    : most > 0 ? Object.keys(counts).filter((id) => counts[id] === most) : [];
  const deltas = winnerScores(context, winnerIds.map((id) => state.entryOwnerById[id] ?? ""));
  const names = new Map(context.players.map(({ id, name }) => [id, name]));
  const entries = state.entries
    .map((entry) => ({
      ...entry,
      votes: counts[entry.id] ?? 0,
      authorName: names.get(state.entryOwnerById[entry.id] ?? "") ?? "?"
    }))
    .sort((a, b) => b.votes - a.votes || a.label.localeCompare(b.label));
  const scored = showScoreboard(state, context, entries, winnerIds, deltas);
  if (winnerIds.length === 0) return scored;
  const avatarsByPlayer = { ...state.avatarsByPlayer };
  if (state.round?.useOwnAvatar || state.round?.useOtherAvatar) {
    for (const [editorId, media] of Object.entries(state.submissionsByPlayer)) {
      const targetId = state.avatarTargetByPlayer[editorId];
      if (targetId && validMedia(media)) avatarsByPlayer[targetId] = media;
    }
  }
  return stageState({ ...scored, avatarsByPlayer }, "winner", context, winnerMs);
}

function completeSubmit(state: BlickwinkelState, context: ServerGameContext): BlickwinkelState {
  const completePhotoTask = state.round?.kind === "photo" && context.players.length > 0 &&
    context.players.every(({ id }) => validMedia(state.submissionsByPlayer[id]));
  const next = completePhotoTask ? { ...state, completedPhotosByPlayer: { ...state.submissionsByPlayer } } : state;
  return next.round?.kind === "pick" ? revealPick(next, context) : prepareCreativeShowcase(next, context);
}

function toPublic(state: BlickwinkelState, context: ServerGameContext): BlickwinkelPublicState {
  const {
    submissionsByPlayer: _submissions,
    ballotsByPlayer: _ballots,
    entryOwnerById: _owners,
    avatarsByPlayer: _avatars,
    avatarTargetByPlayer: _avatarTargets,
    completedPhotosByPlayer: _completedPhotos,
    assignedPhotosByPlayer: _assignedPhotos,
    ...publicState
  } = state;
  const rounds = state.rounds.map((round, index) => index <= state.roundIndex ? round : { ...round, prompt: "" });
  const omitPublicAvatars = state.stage === "avatar" || state.stage === "countdown";
  const entries = state.stage === "submit"
    ? []
    : state.stage === "showcase"
      ? state.entries.map((entry, index) => {
        if (index === state.showcaseIndex) return entry;
        const { media: _media, ...rest } = entry;
        return rest;
      })
      : state.entries;
  return {
    ...publicState,
    rounds,
    finishAt: state.finishAt === null ? null : Date.now() + Math.max(0, state.finishAt - context.now),
    entries,
    playerNames: context.players.map(({ id, name }) => ({
      id,
      name,
      ...(omitPublicAvatars ? {} : { avatar: state.avatarsByPlayer[id] })
    }))
  };
}

export const serverGame: ServerGame<BlickwinkelState, BlickwinkelInput, BlickwinkelPublicState> = {
  manifest: blickwinkelManifest,

  createInitialState(context) {
    return {
      ...createBaseRoundState("round_intro", context.now, {
        durationMs: roundPhaseDurations.roundIntroMs,
        message: localized(context.language, "Wie gut kennt ihr euch?", "How well do you know one another?", "¿Qué tanto se conocen?", "Vous vous connaissez bien ?", "Quanto vocês se conhecem?")
      }),
      stage: "avatar",
      rounds: [],
      roundIndex: 0,
      round: null,
      finishAt: null,
      submissionsByPlayer: {},
      ballotsByPlayer: {},
      entryOwnerById: {},
      entries: [],
      submittedCount: 0,
      totals: Object.fromEntries(context.players.map(({ id }) => [id, 0])),
      roundScores: {},
      winnerIds: [],
      avatarsByPlayer: {},
      avatarTargetByPlayer: {},
      completedPhotosByPlayer: {},
      assignedPhotosByPlayer: {},
      showcaseIndex: 0
    };
  },

  startRound(state, context) {
    const rounds = chooseRounds(context);
    const round = rounds[0] ?? null;
    const avatarsByPlayer = Object.fromEntries(context.players.filter(({ avatar }) => avatar).map(({ id, avatar }) => [id, avatar as string]));
    const next = transitionRoundState<BlickwinkelState>({
      ...state,
      stage: "avatar",
      rounds,
      roundIndex: -1,
      round,
      finishAt: null,
      submissionsByPlayer: {},
      ballotsByPlayer: {},
      entryOwnerById: {},
      entries: [],
      submittedCount: 0,
      totals: Object.fromEntries(context.players.map(({ id }) => [id, 0])),
      roundScores: {},
      winnerIds: [],
      avatarsByPlayer,
      avatarTargetByPlayer: {},
      completedPhotosByPlayer: {},
      assignedPhotosByPlayer: {},
      showcaseIndex: 0
    }, "playing", context.now, {
      startedAt: context.now,
      message: localized(context.language, "Macht zuerst euer Charakterfoto.", "Take your character selfie.", "Tómate una selfi de personaje.", "Prenez votre selfie de personnage.", "Tire uma selfie do seu personagem.")
    });
    next.submittedCount = Object.keys(avatarsByPlayer).length;
    return round && next.submittedCount >= context.players.length
      ? stageState({ ...next, submittedCount: 0, message: "" }, "countdown", context, countdownMs)
      : next;
  },

  handleInput(state, input, context) {
    if (state.phase !== "playing" || !input || typeof input !== "object" ||
        input.runNumber !== context.roundNumber || !isKnownPlayer(context, input.playerId)) return state;

    if (state.stage === "avatar" && input.type === "blickwinkel:avatar") {
      if (hasSubmitted(state.avatarsByPlayer, input.playerId) || !validMedia(input.media)) return state;
      const avatarsByPlayer = { ...state.avatarsByPlayer, [input.playerId]: input.media };
      const next = { ...state, avatarsByPlayer, submittedCount: Object.keys(avatarsByPlayer).length, updatedAt: context.now };
      return next.submittedCount >= context.players.length && state.round
        ? stageState({ ...next, submittedCount: 0, message: "" }, "countdown", context, countdownMs)
        : next;
    }

    if (!state.round || !("roundId" in input) || input.roundId !== state.round.id ||
        !("roundIndex" in input) || input.roundIndex !== state.roundIndex) return state;

    if (state.stage === "submit") {
      if (state.finishAt === null || context.now >= state.finishAt) return state;
      if (hasSubmitted(state.submissionsByPlayer, input.playerId)) return state;
      let value: string;
      if (state.round.kind === "pick" && input.type === "blickwinkel:pick") {
        if (!isKnownPlayer(context, input.targetPlayerId) ||
          (context.players.length > 1 && input.targetPlayerId === input.playerId)) return state;
        value = input.targetPlayerId;
      } else if (state.round.kind === "text" && input.type === "blickwinkel:text") {
        if (typeof input.text !== "string" || input.text.length > 4000) return state;
        value = input.text.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
        if (value.length < 2 || [...value].length > 180) return state;
      } else if ((state.round.kind === "photo" || state.round.kind === "draw") && input.type === "blickwinkel:media") {
        if (!validMedia(input.media)) return state;
        if (state.round.kind === "draw" && state.round.maxStrokes &&
          (!Number.isInteger(input.strokeCount) || !input.strokeCount || input.strokeCount < 1 ||
            input.strokeCount > state.round.maxStrokes)) return state;
        value = input.media;
      } else return state;

      const submissionsByPlayer = { ...state.submissionsByPlayer, [input.playerId]: value };
      const next = { ...state, submissionsByPlayer, submittedCount: Object.keys(submissionsByPlayer).length, updatedAt: context.now };
      return next.submittedCount >= context.players.length ? completeSubmit(next, context) : next;
    }

    if (state.stage === "vote" && input.type === "blickwinkel:ballot") {
      if (hasSubmitted(state.ballotsByPlayer, input.playerId) ||
          !state.entries.some((entry) => entry.id === input.entryId) ||
          state.entryOwnerById[input.entryId] === input.playerId) return state;
      const ballotsByPlayer = { ...state.ballotsByPlayer, [input.playerId]: input.entryId };
      const next = { ...state, ballotsByPlayer, submittedCount: Object.keys(ballotsByPlayer).length, updatedAt: context.now };
      const eligibleCount = context.players.filter(({ id }) =>
        state.entries.some((entry) => state.entryOwnerById[entry.id] !== id)).length;
      return next.submittedCount >= eligibleCount ? revealCreative(next, context) : next;
    }
    return state;
  },

  tick(state, _deltaMs, context) {
    if (state.phase !== "playing" || state.finishAt === null || context.now < state.finishAt) return state;
    if (state.stage === "submit") return completeSubmit(state, context);
    if (state.stage === "showcase") {
      if (state.showcaseIndex + 1 < state.entries.length) {
        return stageState({ ...state, showcaseIndex: state.showcaseIndex + 1 }, "showcase", context, showcaseMs);
      }
      if (state.round?.kind === "pick" || state.entries.length === 0) {
        return stageState(state, "gallery", context, galleryMs);
      }
      if (state.entries.length === 1) return revealCreative(state, context);
      return stageState({ ...state, submittedCount: 0 }, "vote", context, null);
    }
    if (state.stage === "gallery") {
      if (state.round?.kind === "pick") return stageState(state, "scoreboard", context, scoreboardMs);
      if (state.entries.length <= 1) return revealCreative(state, context);
      return stageState({ ...state, submittedCount: 0 }, "vote", context, null);
    }
    if (state.stage === "winner") return stageState(state, "scoreboard", context, scoreboardMs);
    if (state.stage === "scoreboard") {
      if (state.roundIndex + 1 >= state.rounds.length) {
        return transitionRoundState({
          ...state,
          stage: "finished",
          finishAt: null,
          message: localized(context.language, "Die Gruppe hat entschieden!", "The group has spoken!", "¡El grupo ya decidió!", "Le groupe a voté !", "A galera decidiu!")
        }, "locked", context.now, {
          durationMs: roundPhaseDurations.lockedMs,
          message: localized(context.language, "Die Gruppe hat entschieden!", "The group has spoken!", "¡El grupo ya decidió!", "Le groupe a voté !", "A galera decidiu!")
        });
      }
      return stageState(state, "countdown", context, countdownMs);
    }
    if (state.stage !== "countdown") return state;

    const nextIndex = state.roundIndex + 1;
    let round = state.rounds[nextIndex]!;
    let assignedPhotosByPlayer: Record<string, string> = {};
    // Select this variant only at task start, once a complete earlier photo task exists.
    if (round.requirePhoto && shuffle([true, false], context.now + nextIndex * 7919)[0]) {
      const assignments = assignCompletedPhotos(state, context);
      if (Object.keys(assignments).length === context.players.length && context.players.length > 0) {
        const remix = shuffle(getCreativeTasks(context.language).filter((task) => task.useRoundPhoto), context.now + nextIndex)[0];
        if (remix) { round = remix; assignedPhotosByPlayer = assignments; }
      }
    }
    return stageState({
      ...state,
      roundIndex: nextIndex,
      round,
      rounds: state.rounds.map((planned, index) => index === nextIndex ? round : planned),
      submissionsByPlayer: {},
      ballotsByPlayer: {},
      entryOwnerById: {},
      entries: [],
      submittedCount: 0,
      roundScores: {},
      winnerIds: [],
      avatarTargetByPlayer: avatarTargets(round, context.players),
      assignedPhotosByPlayer,
      showcaseIndex: 0,
      message: localized(context.language, "Die nächste Aufgabe wartet!", "Next task!", "¡Siguiente reto!", "À vous pour le prochain défi !", "Próximo desafio!")
    }, "submit", context, submitMs[round.kind]);
  },

  isRoundFinished(state) {
    return state.phase === "locked";
  },

  buildScore(state, context): ScoreEntry[] {
    return Object.entries(state.totals)
      .filter(([, delta]) => delta > 0)
      .map(([playerId, delta]) => ({ playerId, delta, reason: localized(context.language, "Blickwinkel", "Perspectives", "Perspectivas", "Perspectives", "Perspectivas") }));
  },

  toPublicState(state, context) {
    return toPublic(state, context);
  },

  toControllerStateForPlayer(state, context, playerId): BlickwinkelControllerState {
    const needsBallotPhotos = state.stage === "vote" || (state.stage === "submit" && state.round?.kind === "pick");
    const selectedId = state.round?.kind === "pick"
      ? state.submissionsByPlayer[playerId]
      : state.ballotsByPlayer[playerId];
    return {
      ...toPublic(state, context),
      // Input-only screens need no copies of every player's character photo.
      playerNames: context.players.map(({ id, name }) => ({ id, name, ...(needsBallotPhotos ? { avatar: state.avatarsByPlayer[id] } : {}) })),
      entries: state.entries.map(({ id, label, authorId, authorName }) => ({ id, label, authorId, authorName })),
      hasSubmitted: state.stage === "avatar"
        ? hasSubmitted(state.avatarsByPlayer, playerId)
        : state.stage === "submit"
        ? hasSubmitted(state.submissionsByPlayer, playerId)
        : hasSubmitted(state.ballotsByPlayer, playerId),
      selectedId,
      ownEntryId: Object.keys(state.entryOwnerById).find((id) => state.entryOwnerById[id] === playerId),
      basePhoto: state.stage !== "submit" ? undefined
        : state.round?.useRoundPhoto ? state.assignedPhotosByPlayer[playerId]
        : state.round?.useOtherAvatar || state.round?.useOwnAvatar
        ? state.avatarsByPlayer[state.avatarTargetByPlayer[playerId] ?? ""]
        : undefined
    };
  }
};
