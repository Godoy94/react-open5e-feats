import { useMemo, useState } from "react";
import { FeatDetail, ItemDetail } from "./components/EntryDetail";
import { FeatList, ItemList } from "./components/EntryList";
import { FavoritesPanel } from "./components/FavoritesPanel";
import { EmptyState, ErrorState, LoadingState } from "./components/StatusViews";
import { useAsync } from "./hooks/useAsync";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { fetchFeats, fetchMagicItems } from "./services/open5e";
import type { FavoriteEntry, Tab } from "./types/open5e";
import {
  RARITY_ORDER,
  categoriesOf,
  categoryLabel,
  countByRarity,
  documentsOf,
  filterFeats,
  filterItems,
  isFavorite,
  isFavoriteList,
  rarityLabel,
  toggleFavorite,
  type AttunementFilter,
  type FeatFilters,
  type ItemFilters,
  type ItemSort,
  type PrerequisiteFilter,
} from "./utils/catalog";

const FAVORITES_KEY = "open5e-feats:favorites";
const PAGE = 30;

const FEAT_INITIAL: FeatFilters = { query: "", prerequisite: "all", document: "", favoritesOnly: false };
const ITEM_INITIAL: ItemFilters = { query: "", rarity: "", category: "", attunement: "all", document: "", sort: "name", favoritesOnly: false };

export function App() {
  const [tab, setTab] = useState<Tab>("feats");
  const featsAsync = useAsync((signal) => fetchFeats(signal), "feats", "Não foi possível carregar os talentos.");
  const itemsAsync = useAsync((signal) => fetchMagicItems(signal), "items", "Não foi possível carregar os itens mágicos.");
  const [featFilters, setFeatFilters] = useState<FeatFilters>(FEAT_INITIAL);
  const [itemFilters, setItemFilters] = useState<ItemFilters>(ITEM_INITIAL);
  const [selectedFeat, setSelectedFeat] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE);
  const [favorites, setFavorites] = useLocalStorage<FavoriteEntry[]>(FAVORITES_KEY, [], isFavoriteList);

  const feats = useMemo(() => (featsAsync.state.status === "ready" ? featsAsync.state.data : []), [featsAsync.state]);
  const items = useMemo(() => (itemsAsync.state.status === "ready" ? itemsAsync.state.data : []), [itemsAsync.state]);

  const filteredFeats = useMemo(() => filterFeats(feats, featFilters, favorites), [feats, featFilters, favorites]);
  const filteredItems = useMemo(() => filterItems(items, itemFilters, favorites), [items, itemFilters, favorites]);
  const featDocs = useMemo(() => documentsOf(feats), [feats]);
  const itemDocs = useMemo(() => documentsOf(items), [items]);
  const categories = useMemo(() => categoriesOf(items), [items]);
  const rarityCounts = useMemo(() => countByRarity(items), [items]);

  const featDetail = filteredFeats.find((f) => f.slug === selectedFeat) ?? filteredFeats[0] ?? null;
  const itemDetail = filteredItems.find((i) => i.slug === selectedItem) ?? filteredItems[0] ?? null;

  const current = tab === "feats" ? featsAsync : itemsAsync;
  const total = tab === "feats" ? feats.length : items.length;
  const shown = tab === "feats" ? filteredFeats.length : filteredItems.length;

  const switchTab = (next: Tab) => {
    setTab(next);
    setVisible(PAGE);
  };

  const openFavorite = (entry: FavoriteEntry) => {
    setTab(entry.kind);
    setVisible(PAGE);
    if (entry.kind === "feats") {
      setFeatFilters(FEAT_INITIAL);
      setSelectedFeat(entry.slug);
    } else {
      setItemFilters(ITEM_INITIAL);
      setSelectedItem(entry.slug);
    }
  };

  const toggle = (entry: FavoriteEntry) => setFavorites((prev) => toggleFavorite(prev, entry));

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Open5e · Conteúdo aberto de D&D 5e</p>
          <h1>🐉 Grimório de talentos e itens mágicos</h1>
          <p className="lead">Catálogo de talentos (feats) e itens mágicos de D&D 5e com busca, filtros por pré-requisito, raridade, tipo e sintonização, e favoritos salvos no navegador.</p>
        </div>
        <a className="hero-link" href="https://open5e.com/" target="_blank" rel="noreferrer">
          Dados: Open5e ↗
        </a>
      </header>

      <div className="tabs" role="tablist" aria-label="Catálogos">
        <button type="button" role="tab" id="tab-feats" aria-selected={tab === "feats"} aria-controls="catalog" className={`tab${tab === "feats" ? " tab-on" : ""}`} onClick={() => switchTab("feats")}>
          🎖️ Talentos {feats.length > 0 && <span className="tab-count">{feats.length}</span>}
        </button>
        <button type="button" role="tab" id="tab-items" aria-selected={tab === "items"} aria-controls="catalog" className={`tab${tab === "items" ? " tab-on" : ""}`} onClick={() => switchTab("items")}>
          🗡️ Itens mágicos {items.length > 0 && <span className="tab-count">{items.length}</span>}
        </button>
      </div>

      {tab === "feats" ? (
        <section className="panel filters" aria-label="Filtros de talentos">
          <div className="field field-grow">
            <label htmlFor="feat-query">Buscar talento</label>
            <input
              id="feat-query"
              type="search"
              placeholder="Ex.: lucky, spell, vehicle…"
              value={featFilters.query}
              onChange={(e) => {
                setFeatFilters((p) => ({ ...p, query: e.target.value }));
                setVisible(PAGE);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="feat-prereq">Pré-requisito</label>
            <select id="feat-prereq" value={featFilters.prerequisite} onChange={(e) => setFeatFilters((p) => ({ ...p, prerequisite: e.target.value as PrerequisiteFilter }))}>
              <option value="all">Todos</option>
              <option value="with">Com pré-requisito</option>
              <option value="without">Sem pré-requisito</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="feat-doc">Fonte</label>
            <select id="feat-doc" value={featFilters.document} onChange={(e) => setFeatFilters((p) => ({ ...p, document: e.target.value }))}>
              <option value="">Todas as fontes</option>
              {featDocs.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <label className="check">
            <input type="checkbox" checked={featFilters.favoritesOnly} onChange={(e) => setFeatFilters((p) => ({ ...p, favoritesOnly: e.target.checked }))} />
            Somente favoritos
          </label>
        </section>
      ) : (
        <section className="panel filters" aria-label="Filtros de itens mágicos">
          <div className="field field-grow">
            <label htmlFor="item-query">Buscar item mágico</label>
            <input
              id="item-query"
              type="search"
              placeholder="Ex.: sword, ring, potion…"
              value={itemFilters.query}
              onChange={(e) => {
                setItemFilters((p) => ({ ...p, query: e.target.value }));
                setVisible(PAGE);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="item-rarity">Raridade</label>
            <select id="item-rarity" value={itemFilters.rarity} onChange={(e) => setItemFilters((p) => ({ ...p, rarity: e.target.value }))}>
              <option value="">Todas</option>
              {RARITY_ORDER.filter((r) => rarityCounts.some((c) => c.key === r)).map((r) => (
                <option key={r} value={r}>
                  {rarityLabel(r)} ({rarityCounts.find((c) => c.key === r)?.count ?? 0})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="item-category">Tipo</label>
            <select id="item-category" value={itemFilters.category} onChange={(e) => setItemFilters((p) => ({ ...p, category: e.target.value }))}>
              <option value="">Todos os tipos</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="item-attune">Sintonização</label>
            <select id="item-attune" value={itemFilters.attunement} onChange={(e) => setItemFilters((p) => ({ ...p, attunement: e.target.value as AttunementFilter }))}>
              <option value="all">Todos</option>
              <option value="yes">Requer sintonização</option>
              <option value="no">Sem sintonização</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="item-doc">Fonte</label>
            <select id="item-doc" value={itemFilters.document} onChange={(e) => setItemFilters((p) => ({ ...p, document: e.target.value }))}>
              <option value="">Todas as fontes</option>
              {itemDocs.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="item-sort">Ordenar</label>
            <select id="item-sort" value={itemFilters.sort} onChange={(e) => setItemFilters((p) => ({ ...p, sort: e.target.value as ItemSort }))}>
              <option value="name">Nome (A–Z)</option>
              <option value="rarity">Raridade</option>
            </select>
          </div>
          <label className="check">
            <input type="checkbox" checked={itemFilters.favoritesOnly} onChange={(e) => setItemFilters((p) => ({ ...p, favoritesOnly: e.target.checked }))} />
            Somente favoritos
          </label>
        </section>
      )}

      {current.state.status === "loading" && <LoadingState label={tab === "feats" ? "Abrindo o grimório de talentos…" : "Abrindo o baú de itens mágicos…"} />}
      {current.state.status === "error" && <ErrorState message={current.state.message} onRetry={current.retry} />}

      {current.state.status === "ready" && (
        <div className="layout" id="catalog" role="tabpanel" aria-labelledby={tab === "feats" ? "tab-feats" : "tab-items"}>
          <section className="panel catalog" aria-labelledby="catalog-title">
            <div className="panel-head">
              <h2 id="catalog-title">{tab === "feats" ? "Talentos" : "Itens mágicos"}</h2>
              <p className="summary">
                {shown} de {total}
              </p>
            </div>
            {tab === "items" && rarityCounts.length > 0 && (
              <div className="rarity-bar" role="img" aria-label="Distribuição de itens por raridade">
                {rarityCounts.map((r) => (
                  <span key={r.key} className={`rarity-${r.key.replace(" ", "-")}`} style={{ flexGrow: r.count }} title={`${r.label}: ${r.count}`} />
                ))}
              </div>
            )}
            {shown === 0 ? (
              <EmptyState title={tab === "feats" ? "Nenhum talento encontrado." : "Nenhum item mágico encontrado."} description="Ajuste a busca ou os filtros." />
            ) : tab === "feats" ? (
              <FeatList
                feats={filteredFeats.slice(0, visible)}
                selected={featDetail?.slug ?? null}
                isFav={(slug) => isFavorite(favorites, "feats", slug)}
                onSelect={setSelectedFeat}
                onToggleFavorite={(f) => toggle({ kind: "feats", slug: f.slug, name: f.name })}
              />
            ) : (
              <ItemList
                items={filteredItems.slice(0, visible)}
                selected={itemDetail?.slug ?? null}
                isFav={(slug) => isFavorite(favorites, "items", slug)}
                onSelect={setSelectedItem}
                onToggleFavorite={(i) => toggle({ kind: "items", slug: i.slug, name: i.name })}
              />
            )}
            {shown > visible && (
              <div className="load-more">
                <button type="button" className="btn" onClick={() => setVisible((v) => v + PAGE)}>
                  Mostrar mais ({shown - visible} restantes)
                </button>
              </div>
            )}
          </section>
          <aside className="side">
            {tab === "feats" && featDetail && (
              <FeatDetail feat={featDetail} favorite={isFavorite(favorites, "feats", featDetail.slug)} onToggleFavorite={(f) => toggle({ kind: "feats", slug: f.slug, name: f.name })} />
            )}
            {tab === "items" && itemDetail && (
              <ItemDetail item={itemDetail} favorite={isFavorite(favorites, "items", itemDetail.slug)} onToggleFavorite={(i) => toggle({ kind: "items", slug: i.slug, name: i.name })} />
            )}
            <FavoritesPanel favorites={favorites} onOpen={openFavorite} onRemove={(entry) => setFavorites((prev) => toggleFavorite(prev, entry))} />
          </aside>
        </div>
      )}

      <footer className="footer muted small">
        Projeto de portfólio · Dados públicos da Open5e, sem chave de API. Textos em inglês, como publicados nas fontes abertas (SRD e livros OGL). Dungeons & Dragons é marca da Wizards of the Coast.
      </footer>
    </div>
  );
}
