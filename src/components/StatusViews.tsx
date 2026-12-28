export function LoadingState({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className="d20" aria-hidden="true">
        🎲
      </span>
      <p className="muted">{label}</p>
      <div className="skeleton-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="skeleton" key={i} />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="status status-error" role="alert">
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="status status-empty">
      <p className="status-title">{title}</p>
      {description && <p className="muted">{description}</p>}
    </div>
  );
}
