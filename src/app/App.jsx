import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BookOpen, Building2, ClipboardList, GraduationCap, Users } from 'lucide-react'
import Sidebar from '../views/components/Sidebar.jsx'
import Navbar from '../views/components/Navbar.jsx'
import Dashboard from '../views/pages/Dashboard.jsx'
import RecordsPage from '../views/pages/RecordsPage.jsx'
import PerformancePage from '../views/pages/PerformancePage.jsx'

const recordPages = [
  { path: '/students', resource: 'students', title: 'All students', subtitle: 'A complete directory of your enrolled students.', icon: Users },
  { path: '/departments', resource: 'departments', title: 'All departments', subtitle: 'The academic departments at your institution.', icon: Building2 },
  { path: '/courses', resource: 'courses', title: 'All courses', subtitle: 'Browse and manage courses in the database.', icon: BookOpen },
  { path: '/enrollments', resource: 'enrollments', title: 'All enrollments', subtitle: 'Student registrations recorded in the database.', icon: ClipboardList },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <div className="app-shell"><Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} /><main className="main-content"><Navbar onMenu={() => setMenuOpen(true)} /><div className="page-content"><Routes><Route path="/" element={<Dashboard />} />{recordPages.map((page) => <Route key={page.path} path={page.path} element={<RecordsPage {...page} />} />)}<Route path="/performance" element={<PerformancePage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></div></main></div>
}
