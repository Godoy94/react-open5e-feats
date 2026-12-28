import type { FavoriteEntry, Feat, MagicItem } from "../types/open5e";
import {
  categoriesOf,
  categoryLabel,
  countByRarity,
  excerpt,
  filterFeats,
  filterItems,
  isFavoriteList,
  itemCategory,
  normalizeRarity,
  normalizeText,
  parseDescription,
  parseInline,
  toggleFavorite,
  type FeatFilters,
  type ItemFilters,
} from "./catalog";

const feat = (slug: string, over: Partial<Feat> = {}): Feat => ({
  slug,
  name: slug,
  desc: "Descrição",
  prerequisite: "",
  effects: [],
  document: "Level Up Advanced 5e",
  documentUrl: "",
  ...over,
});

const item = (slug: string, over: Partial<MagicItem> = {}): MagicItem => ({
  slug,
  name: slug,
  type: "Wondrous item",
  category: "Wondrous item",
  rarity: "rare",
  rarityKey: "rare",
  attunement: "",
  requiresAttunement: false,
  desc: "Descrição",
  document: "5e Core Rules",
  documentUrl: "",
  ...over,
});

const featFilters: FeatFilters = { query: "", prerequisite: "all", document: "", favoritesOnly: false };
const itemFilters: ItemFilters = { query: "", rarity: "", category: "", attunement: "all", document: "", sort: "name", favoritesOnly: false };

describe("utils/catalog", () => {
  it("normaliza texto ignorando acentos e caixa", () => {
    expect(normalizeText("  Poção Élfica ")).toBe("pocao elfica");
  });

  it("agrupa raridades escritas de formas diferentes", () => {
    expect(normalizeRarity("Rare")).toBe("rare");
    expect(normalizeRarity("very rare")).toBe("very rare");
    expect(normalizeRarity("Very Rare")).toBe("very rare");
    expect(normalizeRarity("common ")).toBe("common");
    expect(normalizeRarity("Artifact")).toBe("artifact");
    expect(normalizeRarity("legendary")).toBe("legendary");
  });

  it("marca raridades variáveis", () => {
    expect(normalizeRarity("varies")).toBe("varies");
    expect(normalizeRarity("uncommon (+1), rare (+2), or very rare (+3)")).toBe("varies");
    expect(normalizeRarity("very rare or legendary")).toBe("varies");
    expect(normalizeRarity("")).toBe("unknown");
  });

  it("extrai a categoria do tipo do item", () => {
    expect(itemCategory("Weapon (any sword)")).toBe("Weapon");
    expect(itemCategory("Wondrous Item")).toBe("Wondrous item");
    expect(itemCategory("")).toBe("Other");
    expect(categoryLabel("Potion")).toBe("Poção");
    expect(categoryLabel("Custom")).toBe("Custom");
  });

  it("lista categorias e conta raridades", () => {
    const items = [item("a", { category: "Ring" }), item("b"), item("c", { rarityKey: "legendary" })];
    expect(categoriesOf(items)).toEqual(["Ring", "Wondrous item"]);
    expect(countByRarity(items)).toEqual([
      { key: "rare", label: "Raro", count: 2 },
      { key: "legendary", label: "Lendário", count: 1 },
    ]);
  });

  it("filtra talentos por busca, pré-requisito e fonte", () => {
    const feats = [
      feat("ace-driver", { name: "Ace Driver", prerequisite: "Proficiency with a type of vehicle" }),
      feat("alert", { name: "Alert", document: "Tome of Heroes" }),
      feat("lucky", { name: "Lucky", effects: ["Reroll a d20"] }),
    ];
    expect(filterFeats(feats, { ...featFilters, query: "vehicle" }, []).map((f) => f.slug)).toEqual(["ace-driver"]);
    expect(filterFeats(feats, { ...featFilters, query: "d20" }, []).map((f) => f.slug)).toEqual(["lucky"]);
    expect(filterFeats(feats, { ...featFilters, prerequisite: "with" }, []).map((f) => f.slug)).toEqual(["ace-driver"]);
    expect(filterFeats(feats, { ...featFilters, prerequisite: "without" }, []).map((f) => f.slug)).toEqual(["alert", "lucky"]);
    expect(filterFeats(feats, { ...featFilters, document: "Tome of Heroes" }, []).map((f) => f.slug)).toEqual(["alert"]);
  });

  it("ordena talentos por nome", () => {
    const feats = [feat("z", { name: "Zeal" }), feat("a", { name: "Alert" })];
    expect(filterFeats(feats, featFilters, []).map((f) => f.name)).toEqual(["Alert", "Zeal"]);
  });

  it("filtra itens por raridade, tipo, sintonização e favoritos", () => {
    const items = [
      item("ring", { name: "Ring", category: "Ring", requiresAttunement: true }),
      item("sword", { name: "Sword", category: "Weapon", rarityKey: "legendary" }),
      item("potion", { name: "Potion", category: "Potion", rarityKey: "common" }),
    ];
    const favs: FavoriteEntry[] = [{ kind: "items", slug: "sword", name: "Sword" }];
    expect(filterItems(items, { ...itemFilters, rarity: "legendary" }, favs).map((i) => i.slug)).toEqual(["sword"]);
    expect(filterItems(items, { ...itemFilters, category: "Ring" }, favs).map((i) => i.slug)).toEqual(["ring"]);
    expect(filterItems(items, { ...itemFilters, attunement: "yes" }, favs).map((i) => i.slug)).toEqual(["ring"]);
    expect(filterItems(items, { ...itemFilters, attunement: "no" }, favs).map((i) => i.slug)).toEqual(["potion", "sword"]);
    expect(filterItems(items, { ...itemFilters, favoritesOnly: true }, favs).map((i) => i.slug)).toEqual(["sword"]);
    expect(filterItems(items, { ...itemFilters, sort: "rarity" }, favs).map((i) => i.slug)).toEqual(["potion", "ring", "sword"]);
  });

  it("alterna favoritos por tipo e slug", () => {
    const a: FavoriteEntry = { kind: "feats", slug: "lucky", name: "Lucky" };
    const b: FavoriteEntry = { kind: "items", slug: "lucky", name: "Lucky Charm" };
    const list = toggleFavorite(toggleFavorite([], a), b);
    expect(list).toHaveLength(2);
    expect(toggleFavorite(list, a)).toEqual([b]);
    expect(isFavoriteList(list)).toBe(true);
    expect(isFavoriteList([{ kind: "spells", slug: "x" }])).toBe(false);
  });

  it("converte descrições em parágrafos, listas e tabelas", () => {
    const blocks = parseDescription("Intro.\n\n* **Flight**: fly.\n* Swim.\n\n| d8 | Effect |\n|----|----|\n| 1 | Fire |");
    expect(blocks[0]).toEqual({ kind: "paragraph", text: "Intro." });
    expect(blocks[1]).toEqual({ kind: "list", items: ["**Flight**: fly.", "Swim."] });
    expect(blocks[2]).toEqual({ kind: "table", rows: [["d8", "Effect"], ["1", "Fire"]] });
    expect(parseDescription("")).toEqual([]);
  });

  it("separa negrito e itálico", () => {
    expect(parseInline("Use **action** or *bonus*")).toEqual([
      { text: "Use ", bold: false, italic: false },
      { text: "action", bold: true, italic: false },
      { text: " or ", bold: false, italic: false },
      { text: "bonus", bold: false, italic: true },
    ]);
  });

  it("gera resumo curto sem marcação", () => {
    expect(excerpt("**Bold** text", 50)).toBe("Bold text");
    const long = excerpt("palavra ".repeat(40), 30);
    expect(long.endsWith("…")).toBe(true);
    expect(long.length).toBeLessThanOrEqual(31);
  });
});
