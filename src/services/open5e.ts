import type { Feat, MagicItem } from "../types/open5e";
import { itemCategory, normalizeRarity } from "../utils/catalog";

export const OPEN5E_FEATS = "https://api.open5e.com/v1/feats/";
export const OPEN5E_MAGIC_ITEMS = "https://api.open5e.com/v1/magicitems/";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Dict = Record<string, unknown>;

export const isDict = (v: unknown): v is Dict => typeof v === "object" && v !== null && !Array.isArray(v);
export const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
export const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("Não foi possível conectar à Open5e. Verifique sua conexão.", 0);
  }
  if (!response.ok) throw new ApiError(`A Open5e respondeu com o status ${response.status}.`, response.status);
  return (await response.json()) as unknown;
}

/** Limpa o texto de pré-requisito, que às vezes vem como "Prerequisite: ..." ou entre asteriscos. */
export function cleanPrerequisite(value: unknown): string {
  return str(value)
    .replace(/^\*+|\*+$/g, "")
    .replace(/^prerequisites?:\s*/i, "")
    .replace(/\*+/g, "")
    .trim();
}

export function mapFeat(entry: unknown): Feat | null {
  if (!isDict(entry)) return null;
  const slug = str(entry.slug);
  const name = str(entry.name);
  if (!slug || !name) return null;
  return {
    slug,
    name,
    desc: str(entry.desc),
    prerequisite: cleanPrerequisite(entry.prerequisite),
    effects: arr(entry.effects_desc).map(str).filter(Boolean),
    document: str(entry.document__title) || "Fonte desconhecida",
    documentUrl: str(entry.document__url),
  };
}

export function mapMagicItem(entry: unknown): MagicItem | null {
  if (!isDict(entry)) return null;
  const slug = str(entry.slug);
  const name = str(entry.name);
  if (!slug || !name) return null;
  const type = str(entry.type);
  const rarity = str(entry.rarity).replace(/\s+/g, " ");
  const attunement = str(entry.requires_attunement);
  return {
    slug,
    name,
    type,
    category: itemCategory(type),
    rarity,
    rarityKey: normalizeRarity(rarity),
    attunement,
    requiresAttunement: /attunement/i.test(attunement),
    desc: str(entry.desc),
    document: str(entry.document__title) || "Fonte desconhecida",
    documentUrl: str(entry.document__url),
  };
}

export function mapList<T>(payload: unknown, map: (entry: unknown) => T | null): T[] {
  const results = isDict(payload) ? arr(payload.results) : arr(payload);
  return results.map(map).filter((x): x is T => x !== null);
}

export async function fetchFeats(signal?: AbortSignal): Promise<Feat[]> {
  return mapList(await getJson(`${OPEN5E_FEATS}?limit=500`, signal), mapFeat);
}

export async function fetchMagicItems(signal?: AbortSignal): Promise<MagicItem[]> {
  return mapList(await getJson(`${OPEN5E_MAGIC_ITEMS}?limit=2000`, signal), mapMagicItem);
}
