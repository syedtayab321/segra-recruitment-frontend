import { LoaderCircle, Search, Inbox, AlertCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode, ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

export function FullPageLoader() { return <div className="full-loader"><LoaderCircle className="spin" size={30}/><span>Preparing your workspace…</span></div>; }
export function PageLoader({ label = 'Loading data…' }: { label?: string }) { return <div className="page-loader"><LoaderCircle className="spin" size={22}/><span>{label}</span></div>; }
export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="page-header-action">{action}</div>}</div>;
}
export function Button({ children, variant = 'primary', size = 'md', className, loading, block, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary'|'secondary'|'ghost'|'danger'|'outline'; size?: 'sm'|'md'|'lg'; loading?: boolean; block?: boolean }) {
  return <button {...props} className={clsx('btn', `btn-${variant}`, `btn-${size}`, block && 'btn-block', className)} disabled={disabled || loading}>{loading && <LoaderCircle size={16} className="spin"/>}{children}</button>;
}
export function Card({ children, className }: { children: ReactNode; className?: string }) { return <section className={clsx('card', className)}>{children}</section>; }
export function StatCard({ label, value, detail, icon, tone = 'blue' }: { label: string; value: string|number; detail?: string; icon: ReactNode; tone?: string }) {
  return <Card className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-copy"><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div></Card>;
}
export function StatusBadge({ status }: { status: string }) { return <span className={`status-badge status-${status}`}>{status.replace(/_/g, ' ')}</span>; }
export function EmptyState({ title, description, action, icon }: { title: string; description: string; action?: ReactNode; icon?: ReactNode }) {
  return <div className="empty-state">{icon || <Inbox size={30}/>}<h3>{title}</h3><p>{description}</p>{action}</div>;
}
export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="error-state"><AlertCircle size={20}/><span>{message}</span>{retry && <button onClick={retry}>Try again</button>}</div>;
}
export function SearchInput({ value, onChange, placeholder = 'Search…' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <label className="search-input"><Search size={17}/><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/>{value && <button type="button" onClick={() => onChange('')} aria-label="Clear search"><X size={15}/></button>}</label>;
}
export function Pagination({ page, limit, total, onChange }: { page: number; limit: number; total: number; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return <div className="pagination"><span>Showing {total ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, total)} of {total}</span><div><button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={17}/></button><span>Page {page} of {pages}</span><button disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={17}/></button></div></div>;
}
export function Field({ label, error, hint, children, required }: { label: string; error?: string; hint?: string; children: ReactNode; required?: boolean }) {
  return <div className="field"><label>{label}{required && <span className="required"> *</span>}</label>{children}{hint && !error && <small className="field-hint">{hint}</small>}{error && <small className="field-error">{error}</small>}</div>;
}
export function Modal({ open, title, children, onClose, wide = false }: { open: boolean; title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></div>{children}</div></div>;
}
export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) { return <nav className="breadcrumbs">{items.map((item, index) => <span key={`${item.label}-${index}`}>{index > 0 && <span className="crumb-sep">/</span>}{item.to ? <Link to={item.to}>{item.label}</Link> : <b>{item.label}</b>}</span>)}</nav>; }
