export type Tab = "feats" | "items";

export interface Feat {
  slug: string;
  name: string;
  desc: string;
  prerequisite: string;
  effects: string[];
  document: string;
  documentUrl: string;
}

export type RarityKey = "common" | "uncommon" | "rare" | "very rare" | "legendary" | "artifact" | "varies" | "unknown";

export interface MagicItem {
  slug: string;
  name: string;
  type: string;
  category: string;
  rarity: string;
  rarityKey: RarityKey;
  attunement: string;
  requiresAttunement: boolean;
  desc: string;
  document: string;
  documentUrl: string;
}

export interface FavoriteEntry {
  kind: Tab;
  slug: string;
  name: string;
}
