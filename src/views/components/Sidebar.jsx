import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, BookOpen, ClipboardList, GraduationCap, GraduationCap as BrandMark, ChevronsLeft } from 'lucide-react'

const primaryLinks = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/enrollments', label: 'Enrollments', icon: ClipboardList },
  { to: '/performance', label: 'Performance', icon: GraduationCap },
]

export default function Sidebar({ open, onClose }) {
  return <>
    {open && <button className="sidebar-overlay" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <NavLink className="brand" to="/" onClick={onClose}><span className="brand-mark"><BrandMark size={21} /></span><span>Student Management</span></NavLink>
      <div className="workspace-switch"><span className="workspace-avatar">A</span><span><strong>Academic workspace</strong><small>Database records</small></span><ChevronsLeft className="workspace-chevron" size={17} /></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="main-nav">{primaryLinks.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-footer"><div className="avatar avatar-admin">A</div><div className="admin-details"><strong>Administrator</strong><span>Management</span></div></div>
      </div>
    </aside>
  </>
}
