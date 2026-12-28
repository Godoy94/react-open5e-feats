import type { FavoriteEntry } from "../types/open5e";

interface Props {
  favorites: FavoriteEntry[];
  onOpen: (entry: FavoriteEntry) => void;
  onRemove: (entry: FavoriteEntry) => void;
}

export function FavoritesPanel({ favorites, onOpen, onRemove }: Props) {
  return (
    <section className="panel favorites" aria-labelledby="favorites-title">
      <div className="panel-head">
        <h2 id="favorites-title">Favoritos ({favorites.length})</h2>
      </div>
      {favorites.length === 0 ? (
        <p className="muted small">Marque a estrela de um talento ou item mágico para guardá-lo aqui. Os favoritos ficam salvos no navegador.</p>
      ) : (
        <ul className="fav-list">
          {favorites.map((f) => (
            <li key={`${f.kind}:${f.slug}`}>
              <button type="button" className="linklike" onClick={() => onOpen(f)} aria-label={`Abrir ${f.name}`}>
                {f.kind === "feats" ? "🎖️" : "🗡️"} {f.name}
              </button>
              <button type="button" className="fav fav-on" aria-label={`Remover ${f.name} dos favoritos`} onClick={() => onRemove(f)}>
                ★
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
