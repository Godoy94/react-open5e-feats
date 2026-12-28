import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";

const feats = [
  { slug: "ace-driver", name: "Ace Driver", desc: "You are a virtuoso of driving.", prerequisite: "Prerequisite: Proficiency with a type of vehicle", effects_desc: ["You gain an expertise die."], document__title: "Level Up Advanced 5e", document__url: "https://a5esrd.com" },
  { slug: "alert", name: "Alert", desc: "Always on the lookout for danger.", prerequisite: null, effects_desc: [], document__title: "Tome of Heroes" },
  { slug: "grappler", name: "Grappler", desc: "You've developed the skills necessary to hold your own in close-quarters grappling.", prerequisite: null, effects_desc: [], document__title: "5e Core Rules" },
];

const items = [
  { slug: "bag-of-holding", name: "Bag of Holding", type: "Wondrous item", rarity: "uncommon", requires_attunement: "", desc: "This bag has an interior space considerably larger than its outside dimensions.", document__title: "5e Core Rules" },
  { slug: "flame-tongue", name: "Flame Tongue", type: "Weapon (any sword)", rarity: "Rare", requires_attunement: "requires attunement", desc: "You can use a bonus action to speak this magic sword's command word.", document__title: "5e Core Rules" },
  { slug: "ring-of-three-wishes", name: "Ring of Three Wishes", type: "Ring", rarity: "legendary", requires_attunement: "", desc: "While wearing this ring, you can expend a charge.", document__title: "Vault of Magic" },
  { slug: "belt", name: "Belt of Giant Strength", type: "Wondrous item", rarity: "varies", requires_attunement: "requires attunement", desc: "| Type | Strength |\n|---|---|\n| Hill | 21 |", document__title: "5e Core Rules" },
];

const jsonResponse = (body: unknown, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

function mockApi(options: { failFeats?: boolean; failItems?: boolean } = {}) {
  const state = { ...options };
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("/feats/")) return state.failFeats ? jsonResponse({}, 500) : jsonResponse({ count: feats.length, results: feats });
    if (url.includes("/magicitems/")) return state.failItems ? jsonResponse({}, 503) : jsonResponse({ count: items.length, results: items });
    return jsonResponse({}, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, state };
}

const catalog = () => screen.getByRole("tabpanel").querySelector<HTMLElement>("section.catalog")!;

describe("App Grimório Open5e", () => {
  it("lista os talentos na aba inicial", async () => {
    mockApi();
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Talentos" })).toBeInTheDocument();
    expect(within(catalog()).getByText("Ace Driver")).toBeInTheDocument();
    expect(within(catalog()).getByText("3 de 3")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Talentos/ })).toHaveAttribute("aria-selected", "true");
  });

  it("mostra os detalhes do primeiro talento com benefícios", async () => {
    mockApi();
    render(<App />);
    const detail = await screen.findByRole("region", { name: "Detalhes do talento Ace Driver" });
    expect(within(detail).getByText("Proficiency with a type of vehicle")).toBeInTheDocument();
    expect(within(detail).getByText("You gain an expertise die.")).toBeInTheDocument();
  });

  it("seleciona outro talento", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(within(catalog()).getByRole("button", { name: /^Grappler/ }));
    const detail = await screen.findByRole("region", { name: "Detalhes do talento Grappler" });
    expect(within(detail).getByText("nenhum")).toBeInTheDocument();
  });

  it("busca talentos", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.type(screen.getByLabelText("Buscar talento"), "lookout");
    expect(within(catalog()).getByText("Alert")).toBeInTheDocument();
    expect(within(catalog()).queryByText("Grappler")).not.toBeInTheDocument();
  });

  it("filtra talentos por pré-requisito", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.selectOptions(screen.getByLabelText("Pré-requisito"), "with");
    expect(within(catalog()).getByText("1 de 3")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Pré-requisito"), "without");
    expect(within(catalog()).getByText("2 de 3")).toBeInTheDocument();
  });

  it("filtra talentos por fonte", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.selectOptions(screen.getByLabelText("Fonte"), "Tome of Heroes");
    expect(within(catalog()).getByText("Alert")).toBeInTheDocument();
    expect(within(catalog()).queryByText("Ace Driver")).not.toBeInTheDocument();
  });

  it("mostra estado vazio na busca de talentos", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.type(screen.getByLabelText("Buscar talento"), "zzzz");
    expect(screen.getByText("Nenhum talento encontrado.")).toBeInTheDocument();
  });

  it("troca para a aba de itens mágicos", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    expect(await screen.findByRole("heading", { name: "Itens mágicos" })).toBeInTheDocument();
    expect(within(catalog()).getByText("Bag of Holding")).toBeInTheDocument();
    expect(within(catalog()).getByText("4 de 4")).toBeInTheDocument();
  });

  it("mostra detalhes do item com raridade e sintonização", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await userEvent.click(await within(catalog()).findByRole("button", { name: /^Flame Tongue/ }));
    const detail = screen.getByRole("region", { name: "Detalhes do item Flame Tongue" });
    expect(within(detail).getByText(/Weapon \(any sword\), Rare \(requires attunement\)/)).toBeInTheDocument();
    expect(within(detail).getByText("Arma")).toBeInTheDocument();
  });

  it("filtra itens por raridade", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await screen.findByLabelText("Raridade");
    await userEvent.selectOptions(screen.getByLabelText("Raridade"), "legendary");
    expect(within(catalog()).getByText("Ring of Three Wishes")).toBeInTheDocument();
    expect(within(catalog()).getByText("1 de 4")).toBeInTheDocument();
  });

  it("filtra itens por tipo e sintonização", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await screen.findByLabelText("Tipo");
    await userEvent.selectOptions(screen.getByLabelText("Tipo"), "Wondrous item");
    expect(within(catalog()).getByText("2 de 4")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Sintonização"), "yes");
    expect(within(catalog()).getByText("Belt of Giant Strength")).toBeInTheDocument();
    expect(within(catalog()).getByText("1 de 4")).toBeInTheDocument();
  });

  it("renderiza tabelas da descrição", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await userEvent.click(await within(catalog()).findByRole("button", { name: /^Belt of Giant Strength/ }));
    const detail = screen.getByRole("region", { name: "Detalhes do item Belt of Giant Strength" });
    expect(within(detail).getByRole("table")).toBeInTheDocument();
    expect(within(detail).getByText("Hill")).toBeInTheDocument();
  });

  it("ordena itens por raridade", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await screen.findByLabelText("Ordenar");
    await userEvent.selectOptions(screen.getByLabelText("Ordenar"), "rarity");
    const names = within(catalog())
      .getAllByRole("listitem")
      .map((li) => li.querySelector(".entry-name")?.textContent);
    expect(names).toEqual(["Bag of Holding", "Flame Tongue", "Ring of Three Wishes", "Belt of Giant Strength"]);
  });

  it("favorita talentos e itens e persiste", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Alert aos favoritos" }));
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Adicionar Flame Tongue aos favoritos" }));
    expect(screen.getByRole("region", { name: "Favoritos (2)" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("open5e-feats:favorites") ?? "[]")).toHaveLength(2);
  });

  it("abre um favorito de outra aba", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Adicionar Ring of Three Wishes aos favoritos" }));
    await userEvent.click(screen.getByRole("tab", { name: /Talentos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Abrir Ring of Three Wishes" }));
    expect(await screen.findByRole("region", { name: "Detalhes do item Ring of Three Wishes" })).toBeInTheDocument();
  });

  it("filtra somente favoritos e remove favorito", async () => {
    mockApi();
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByLabelText("Somente favoritos"));
    expect(screen.getByText("Nenhum talento encontrado.")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Somente favoritos"));
    await userEvent.click(screen.getByRole("button", { name: "Adicionar Grappler aos favoritos" }));
    await userEvent.click(screen.getByLabelText("Somente favoritos"));
    expect(within(catalog()).getByText("1 de 3")).toBeInTheDocument();
    const favs = screen.getByRole("region", { name: "Favoritos (1)" });
    await userEvent.click(within(favs).getByRole("button", { name: "Remover Grappler dos favoritos" }));
    expect(screen.getByRole("region", { name: "Favoritos (0)" })).toBeInTheDocument();
  });

  it("mostra erro nos talentos e tenta novamente", async () => {
    const { state } = mockApi({ failFeats: true });
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("status 500");
    state.failFeats = false;
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("heading", { name: "Talentos" })).toBeInTheDocument();
  });

  it("mostra erro nos itens mágicos", async () => {
    mockApi({ failItems: true });
    render(<App />);
    await screen.findByRole("heading", { name: "Talentos" });
    await userEvent.click(screen.getByRole("tab", { name: /Itens mágicos/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("status 503");
  });
});
