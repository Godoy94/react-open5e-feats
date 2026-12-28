import { ApiError, cleanPrerequisite, fetchFeats, fetchMagicItems, mapFeat, mapList, mapMagicItem } from "./open5e";

const jsonResponse = (body: unknown, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

describe("services/open5e", () => {
  it("limpa o texto de pré-requisito", () => {
    expect(cleanPrerequisite("Prerequisite: Proficiency with a type of vehicle")).toBe("Proficiency with a type of vehicle");
    expect(cleanPrerequisite("*Wisdom 13 or higher*")).toBe("Wisdom 13 or higher");
    expect(cleanPrerequisite(null)).toBe("");
  });

  it("normaliza um talento", () => {
    const f = mapFeat({ slug: "ace-driver", name: "Ace Driver", desc: "You drive.", prerequisite: "Prerequisite: Vehicle", effects_desc: ["A", "", "B"], document__title: "Level Up Advanced 5e" })!;
    expect(f.prerequisite).toBe("Vehicle");
    expect(f.effects).toEqual(["A", "B"]);
    expect(f.document).toBe("Level Up Advanced 5e");
  });

  it("normaliza um item mágico", () => {
    const i = mapMagicItem({ slug: "bag", name: "Bag", type: "Wondrous Item", rarity: "Uncommon", requires_attunement: "requires attunement", desc: "..." })!;
    expect(i.category).toBe("Wondrous item");
    expect(i.rarityKey).toBe("uncommon");
    expect(i.requiresAttunement).toBe(true);
    expect(i.document).toBe("Fonte desconhecida");
  });

  it("descarta entradas sem slug ou nome", () => {
    expect(mapFeat({ name: "x" })).toBeNull();
    expect(mapMagicItem(null)).toBeNull();
    expect(mapList({ results: [{ slug: "a", name: "A" }, {}] }, mapFeat)).toHaveLength(1);
  });

  it("busca talentos e itens com limites altos", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) =>
      jsonResponse({ results: String(input).includes("/feats/") ? [{ slug: "f", name: "Feat" }] : [{ slug: "i", name: "Item", rarity: "rare" }] }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchFeats()).toHaveLength(1);
    expect(await fetchMagicItems()).toHaveLength(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://api.open5e.com/v1/feats/?limit=500");
    expect(String(fetchMock.mock.calls[1][0])).toBe("https://api.open5e.com/v1/magicitems/?limit=2000");
  });

  it("lança erro em falha HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 502)));
    await expect(fetchFeats()).rejects.toBeInstanceOf(ApiError);
  });

  it("lança erro de conexão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(fetchMagicItems()).rejects.toThrow("conectar à Open5e");
  });
});
