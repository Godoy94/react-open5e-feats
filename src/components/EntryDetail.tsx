import type { Feat, MagicItem } from "../types/open5e";
import { categoryLabel, rarityLabel } from "../utils/catalog";
import { RichText } from "./RichText";

interface FeatProps {
  feat: Feat;
  favorite: boolean;
  onToggleFavorite: (feat: Feat) => void;
}

export function FeatDetail({ feat, favorite, onToggleFavorite }: FeatProps) {
  return (
    <section className="panel detail" aria-label={`Detalhes do talento ${feat.name}`}>
      <p className="eyebrow">Talento · {feat.document}</p>
      <h2>{feat.name}</h2>
      <p className={`prereq${feat.prerequisite ? "" : " muted"}`}>
        <strong>Pré-requisito:</strong> {feat.prerequisite || "nenhum"}
      </p>
      <RichText text={feat.desc} />
      {feat.effects.length > 0 && (
        <div className="effects">
          <h3>Benefícios</h3>
          <ul>
            {feat.effects.map((e, i) => (
              <li key={i}>{e.replace(/\*+/g, "")}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="detail-actions">
        <button type="button" className={`btn${favorite ? " btn-fav" : ""}`} aria-pressed={favorite} onClick={() => onToggleFavorite(feat)}>
          {favorite ? "★ Nos favoritos" : "☆ Favoritar"}
        </button>
        {feat.documentUrl && (
          <a className="btn btn-link" href={feat.documentUrl} target="_blank" rel="noreferrer">
            Fonte: {feat.document} ↗
          </a>
        )}
      </div>
    </section>
  );
}

interface ItemProps {
  item: MagicItem;
  favorite: boolean;
  onToggleFavorite: (item: MagicItem) => void;
}

export function ItemDetail({ item, favorite, onToggleFavorite }: ItemProps) {
  return (
    <section className="panel detail" aria-label={`Detalhes do item ${item.name}`}>
      <p className="eyebrow">Item mágico · {item.document}</p>
      <h2>{item.name}</h2>
      <p className="item-line">
        <em>
          {item.type || categoryLabel(item.category)}, {item.rarity || "raridade não informada"}
          {item.attunement ? ` (${item.attunement})` : ""}
        </em>
      </p>
      <div className="entry-meta">
        <span className={`tag rarity rarity-${item.rarityKey.replace(" ", "-")}`}>{rarityLabel(item.rarityKey)}</span>
        <span className="tag">{categoryLabel(item.category)}</span>
        <span className="tag">{item.requiresAttunement ? "Requer sintonização" : "Sem sintonização"}</span>
      </div>
      <RichText text={item.desc} />
      <div className="detail-actions">
        <button type="button" className={`btn${favorite ? " btn-fav" : ""}`} aria-pressed={favorite} onClick={() => onToggleFavorite(item)}>
          {favorite ? "★ Nos favoritos" : "☆ Favoritar"}
        </button>
        {item.documentUrl && (
          <a className="btn btn-link" href={item.documentUrl} target="_blank" rel="noreferrer">
            Fonte: {item.document} ↗
          </a>
        )}
      </div>
    </section>
  );
}
