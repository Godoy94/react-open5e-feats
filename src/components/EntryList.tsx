import type { Feat, MagicItem } from "../types/open5e";
import { categoryLabel, excerpt, rarityLabel } from "../utils/catalog";

interface FeatListProps {
  feats: Feat[];
  selected: string | null;
  isFav: (slug: string) => boolean;
  onSelect: (slug: string) => void;
  onToggleFavorite: (feat: Feat) => void;
}

export function FeatList({ feats, selected, isFav, onSelect, onToggleFavorite }: FeatListProps) {
  return (
    <ul className="entries">
      {feats.map((feat) => {
        const fav = isFav(feat.slug);
        return (
          <li key={feat.slug} className={`entry${selected === feat.slug ? " entry-selected" : ""}`}>
            <button type="button" className="entry-main" onClick={() => onSelect(feat.slug)} aria-pressed={selected === feat.slug}>
              <span className="entry-name">{feat.name}</span>
              <span className="entry-meta">
                {feat.prerequisite ? <span className="tag tag-prereq">Pré-requisito: {feat.prerequisite}</span> : <span className="tag">Sem pré-requisito</span>}
                <span className="tag tag-doc">{feat.document}</span>
              </span>
              <span className="entry-excerpt">{excerpt(feat.desc)}</span>
            </button>
            <button
              type="button"
              className={`fav${fav ? " fav-on" : ""}`}
              aria-pressed={fav}
              aria-label={fav ? `Remover ${feat.name} dos favoritos` : `Adicionar ${feat.name} aos favoritos`}
              onClick={() => onToggleFavorite(feat)}
            >
              {fav ? "★" : "☆"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface ItemListProps {
  items: MagicItem[];
  selected: string | null;
  isFav: (slug: string) => boolean;
  onSelect: (slug: string) => void;
  onToggleFavorite: (item: MagicItem) => void;
}

export function ItemList({ items, selected, isFav, onSelect, onToggleFavorite }: ItemListProps) {
  return (
    <ul className="entries">
      {items.map((item) => {
        const fav = isFav(item.slug);
        return (
          <li key={item.slug} className={`entry${selected === item.slug ? " entry-selected" : ""}`}>
            <button type="button" className="entry-main" onClick={() => onSelect(item.slug)} aria-pressed={selected === item.slug}>
              <span className="entry-name">{item.name}</span>
              <span className="entry-meta">
                <span className={`tag rarity rarity-${item.rarityKey.replace(" ", "-")}`}>{rarityLabel(item.rarityKey)}</span>
                <span className="tag">{categoryLabel(item.category)}</span>
                {item.requiresAttunement && <span className="tag tag-attune">Sintonização</span>}
              </span>
              <span className="entry-excerpt">{excerpt(item.desc)}</span>
            </button>
            <button
              type="button"
              className={`fav${fav ? " fav-on" : ""}`}
              aria-pressed={fav}
              aria-label={fav ? `Remover ${item.name} dos favoritos` : `Adicionar ${item.name} aos favoritos`}
              onClick={() => onToggleFavorite(item)}
            >
              {fav ? "★" : "☆"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
