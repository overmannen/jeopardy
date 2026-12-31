export type MediaType = "image" | "video" | "youtube";

export type Media = {
  type: MediaType;
  url: string;
};

export type CardData = {
  id: string;
  value: number;
  question: string;
  answer: string;
  media?: Media | null;
};

export type Category = {
  id: string;
  name: string;
  cards: CardData[];
};

export type Game = {
  id: string;
  name: string;
  userId?: string;
  categories: Category[];
};

export type Team = {
  name: string;
  points: number;
};
