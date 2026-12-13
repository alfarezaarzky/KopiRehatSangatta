import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  text?: string
  action?: ReactNode
}

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="state-block">
      <p className="state-block__title">{title}</p>
      {text && <p className="state-block__text">{text}</p>}
      {action}
    </div>
  )
}

export function MenuSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="menu-grid" aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat menu…</span>
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton--media" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--text" />
          <div className="skeleton skeleton--row" />
        </div>
      ))}
    </div>
  )
}

export function PageLoading({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="state-block" role="status" aria-live="polite">
      <p className="state-block__title">{label}</p>
    </div>
  )
}
