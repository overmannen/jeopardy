import { CardData, Category, Game } from "../types";

export const DEFAULT_VALUES = [100, 200, 300, 400, 500];

export const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export const createEmptyCards = (): CardData[] =>
  DEFAULT_VALUES.map((value) => ({
    id: newId(),
    value,
    question: "",
    answer: "",
    media: null,
  }));

/**
 * Makes sure a game loaded from Firestore has the current shape.
 * Older games only stored category names (no cards), so they get empty cards.
 */
export const normalizeGame = (id: string, data: Record<string, unknown>): Game => {
  const rawCategories = Array.isArray(data.categories) ? data.categories : [];
  const categories: Category[] = rawCategories.map(
    (raw: Partial<Category>) => ({
      id: raw.id ?? newId(),
      name: raw.name ?? "",
      cards:
        Array.isArray(raw.cards) && raw.cards.length > 0
          ? raw.cards.map((card) => ({
              id: card.id ?? newId(),
              value: card.value ?? 0,
              question: card.question ?? "",
              answer: card.answer ?? "",
              media: card.media ?? null,
            }))
          : createEmptyCards(),
    })
  );

  return {
    id,
    name: typeof data.name === "string" ? data.name : "",
    userId: typeof data.userId === "string" ? data.userId : undefined,
    categories,
  };
};

/** Strips the id before writing to Firestore (the id is the document id). */
export const toFirestore = (game: Game) => ({
  name: game.name,
  userId: game.userId,
  categories: game.categories,
});
