import { useEffect } from 'react'
import { Search, X, ChevronLeft, ChevronRight, MoreHorizontal, Plus, AlertCircle, LoaderCircle } from 'lucide-react'

export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return <label className="search-field"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>
}

export function DashboardCard({ label, value, note, icon: Icon, tone = 'blue', trend }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} strokeWidth={1.8} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong></div>
      {trend && <div className="stat-trend"><span>↗ {trend}</span><small>{note}</small></div>}
    </article>
  )
}

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function Modal({ open, onClose, title, subtitle, children, size = '' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal ${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><h2 id="modal-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button></div>
        {children}
      </section>
    </div>
  )
}

export function FormInput({ label, name, value, onChange, placeholder, type = 'text', options, required, min, max }) {
  return (
    <label className="form-field"><span>{label}{required && <i> *</i>}</span>
      {options ? <select name={name} value={value ?? ''} onChange={onChange} required={required}><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> :
        <input name={name} type={type} value={value ?? ''} onChange={onChange} placeholder={placeholder} required={required} min={min} max={max} />}
    </label>
  )
}

export function ConfirmationDialog({ open, title, message, onCancel, onConfirm, busy }) {
  return <Modal open={open} onClose={onCancel} title={title} subtitle={message}>
    <div className="confirm-actions"><button className="button button-secondary" onClick={onCancel}>Cancel</button><button className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete record'}</button></div>
  </Modal>
}

export function DataTable({ columns, rows, rowKey = 'id', renderActions, emptyText = 'No records found.' }) {
  return (
    <div className="table-scroll"><table className="data-table"><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}{renderActions && <th className="actions-heading">Actions</th>}</tr></thead>
      <tbody>{rows.length ? rows.map((row) => <tr key={row[rowKey]}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}{renderActions && <td className="actions-cell">{renderActions(row)}</td>}</tr>) :
        <tr><td className="empty-cell" colSpan={columns.length + (renderActions ? 1 : 0)}><div className="empty-state"><div className="empty-icon"><MoreHorizontal size={20} /></div><strong>Nothing to see here</strong><span>{emptyText}</span></div></td></tr>}
      </tbody>
    </table></div>
  )
}

export function TableToolbar({ count, children }) {
  return <div className="table-toolbar"><div className="toolbar-info"><span className="green-dot" />{count} records</div><div className="toolbar-controls">{children}</div></div>
}

export function Pagination({ page, pages, total, pageSize, onPageChange }) {
  if (total <= pageSize) return null
  return <div className="pagination"><span>Showing <strong>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong></span><div><button aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={16} /></button><span>Page {page} of {pages}</span><button aria-label="Next page" disabled={page === pages} onClick={() => onPageChange(page + 1)}><ChevronRight size={16} /></button></div></div>
}

export function Button({ children, variant = 'primary', icon: Icon, ...props }) {
  return <button className={`button button-${variant}`} {...props}>{Icon && <Icon size={16} />}{children}</button>
}

export function ErrorState({ error, onRetry }) {
  return <div className="state-card error-state"><AlertCircle size={23} /><strong>We couldn’t load this data</strong><span>{error?.message || 'Something went wrong. Please try again.'}</span><button className="button button-secondary" onClick={onRetry}>Try again</button></div>
}

export function LoadingState() {
  return <div className="state-card"><LoaderCircle className="spin" size={23} /><span>Loading your data…</span></div>
}

export function AddButton({ children = 'Add new', ...props }) {
  return <Button icon={Plus} {...props}>{children}</Button>
}
