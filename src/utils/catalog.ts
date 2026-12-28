import type { FavoriteEntry, Feat, MagicItem, RarityKey } from "../types/open5e";

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export const RARITY_ORDER: RarityKey[] = ["common", "uncommon", "rare", "very rare", "legendary", "artifact", "varies", "unknown"];

export const RARITY_PT: Record<RarityKey, string> = {
  common: "Comum",
  uncommon: "Incomum",
  rare: "Raro",
  "very rare": "Muito raro",
  legendary: "Lendário",
  artifact: "Artefato",
  varies: "Varia",
  unknown: "Não informada",
};

/** Agrupa raridades escritas de formas diferentes ("Rare", "rare", "uncommon (+1), rare (+2)…"). */
export function normalizeRarity(value: string): RarityKey {
  const v = normalizeText(value);
  if (!v) return "unknown";
  if (/varies| or |,|\(|\)/.test(v)) return "varies";
  if (v.startsWith("very rare")) return "very rare";
  if (v.startsWith("uncommon")) return "uncommon";
  if (v.startsWith("common")) return "common";
  if (v.startsWith("rare")) return "rare";
  if (v.startsWith("legendary")) return "legendary";
  if (v.startsWith("artifact")) return "artifact";
  return "unknown";
}

export const rarityLabel = (key: RarityKey) => RARITY_PT[key];

const CATEGORY_PT: Record<string, string> = {
  "Wondrous item": "Item maravilhoso",
  Weapon: "Arma",
  Armor: "Armadura",
  Potion: "Poção",
  Ring: "Anel",
  Staff: "Cajado",
  Wand: "Varinha",
  Rod: "Bastão",
  Scroll: "Pergaminho",
  Ammunition: "Munição",
  Other: "Outro",
};

/** "Weapon (any sword)" → "Weapon"; "Wondrous Item" → "Wondrous item". */
export function itemCategory(type: string): string {
  const base = type.replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase();
  if (!base) return "Other";
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export const categoryLabel = (category: string) => CATEGORY_PT[category] ?? category;

export function categoriesOf(items: MagicItem[]): string[] {
  return [...new Set(items.map((i) => i.category))].sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), "pt-BR"));
}

export function documentsOf(entries: { document: string }[]): string[] {
  return [...new Set(entries.map((e) => e.document))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export type PrerequisiteFilter = "all" | "with" | "without";

export interface FeatFilters {
  query: string;
  prerequisite: PrerequisiteFilter;
  document: string;
  favoritesOnly: boolean;
}

export function filterFeats(feats: Feat[], filters: FeatFilters, favorites: FavoriteEntry[]): Feat[] {
  const q = normalizeText(filters.query);
  return feats
    .filter((f) => {
      if (q && !normalizeText(`${f.name} ${f.desc} ${f.prerequisite} ${f.effects.join(" ")}`).includes(q)) return false;
      if (filters.prerequisite === "with" && !f.prerequisite) return false;
      if (filters.prerequisite === "without" && f.prerequisite) return false;
      if (filters.document && f.document !== filters.document) return false;
      if (filters.favoritesOnly && !favorites.some((x) => x.kind === "feats" && x.slug === f.slug)) return false;
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export type AttunementFilter = "all" | "yes" | "no";
export type ItemSort = "name" | "rarity";

export interface ItemFilters {
  query: string;
  rarity: string;
  category: string;
  attunement: AttunementFilter;
  document: string;
  sort: ItemSort;
  favoritesOnly: boolean;
}

export function filterItems(items: MagicItem[], filters: ItemFilters, favorites: FavoriteEntry[]): MagicItem[] {
  const q = normalizeText(filters.query);
  const filtered = items.filter((i) => {
    if (q && !normalizeText(`${i.name} ${i.desc} ${i.type}`).includes(q)) return false;
    if (filters.rarity && i.rarityKey !== filters.rarity) return false;
    if (filters.category && i.category !== filters.category) return false;
    if (filters.attunement === "yes" && !i.requiresAttunement) return false;
    if (filters.attunement === "no" && i.requiresAttunement) return false;
    if (filters.document && i.document !== filters.document) return false;
    if (filters.favoritesOnly && !favorites.some((x) => x.kind === "items" && x.slug === i.slug)) return false;
    return true;
  });
  return filtered.sort((a, b) => {
    if (filters.sort === "rarity") {
      const diff = RARITY_ORDER.indexOf(a.rarityKey) - RARITY_ORDER.indexOf(b.rarityKey);
      if (diff !== 0) return diff;
    }
    return a.name.localeCompare(b.name, "en");
  });
}

export function countByRarity(items: MagicItem[]): { key: RarityKey; label: string; count: number }[] {
  return RARITY_ORDER.map((key) => ({ key, label: RARITY_PT[key], count: items.filter((i) => i.rarityKey === key).length })).filter((r) => r.count > 0);
}

export function isFavoriteList(value: unknown): value is FavoriteEntry[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as FavoriteEntry).slug === "string" &&
        ((item as FavoriteEntry).kind === "feats" || (item as FavoriteEntry).kind === "items"),
    )
  );
}

export function toggleFavorite(list: FavoriteEntry[], entry: FavoriteEntry): FavoriteEntry[] {
  if (list.some((f) => f.kind === entry.kind && f.slug === entry.slug)) return list.filter((f) => !(f.kind === entry.kind && f.slug === entry.slug));
  return [...list, entry];
}

export const isFavorite = (list: FavoriteEntry[], kind: FavoriteEntry["kind"], slug: string) => list.some((f) => f.kind === kind && f.slug === slug);

export type Block =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; rows: string[][] };

/** Converte a descrição em Markdown simples da Open5e em blocos (parágrafos, listas e tabelas). */
export function parseDescription(desc: string): Block[] {
  const blocks: Block[] = [];
  for (const rawBlock of desc.replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines = rawBlock
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (lines.every((l) => l.startsWith("|"))) {
      const rows = lines
        .filter((l) => !/^\|[\s:|-]+\|$/.test(l))
        .map((l) =>
          l
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim()),
        );
      if (rows.length > 0) blocks.push({ kind: "table", rows });
      continue;
    }
    let paragraph: string[] = [];
    let list: string[] = [];
    const flushParagraph = () => {
      if (paragraph.length > 0) blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    };
    const flushList = () => {
      if (list.length > 0) blocks.push({ kind: "list", items: list });
      list = [];
    };
    for (const line of lines) {
      if (/^[*-]\s+/.test(line)) {
        flushParagraph();
        list.push(line.replace(/^[*-]\s+/, ""));
      } else if (line.startsWith("|")) {
        flushParagraph();
        flushList();
        blocks.push({
          kind: "table",
          rows: [
            line
              .replace(/^\|/, "")
              .replace(/\|$/, "")
              .split("|")
              .map((c) => c.trim()),
          ],
        });
      } else {
        flushList();
        paragraph.push(line);
      }
    }
    flushParagraph();
    flushList();
  }
  return blocks;
}

export interface InlinePart {
  text: string;
  bold: boolean;
  italic: boolean;
}

/** Separa **negrito** e *itálico* do Markdown. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*|_([^_]+)_/g;
  let last = 0;
  for (const m of text.matchAll(regex)) {
    const index = m.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), bold: false, italic: false });
    if (m[1] !== undefined) parts.push({ text: m[1], bold: true, italic: false });
    else parts.push({ text: m[2] ?? m[3] ?? "", bold: false, italic: true });
    last = index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false, italic: false });
  return parts;
}

export function plainText(desc: string): string {
  return desc.replace(/[*_|]/g, " ").replace(/\s+/g, " ").trim();
}

export function excerpt(desc: string, max = 150): string {
  const text = plainText(desc);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).trim()}…`;
}
