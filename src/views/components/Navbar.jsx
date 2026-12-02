import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const titles = { '/': ['Dashboard', 'Overview of student, course, and enrollment records.'], '/students': ['Students', 'Manage your student directory and records.'], '/departments': ['Departments', 'Keep your academic departments organized.'], '/courses': ['Courses', 'Manage course offerings and credit details.'], '/enrollments': ['Enrollments', 'Track student registrations across courses.'], '/performance': ['Academic performance', 'Monitor recorded grades and student progress.'] }

export default function Navbar({ onMenu }) {
  const location = useLocation()
  const [title, subtitle] = titles[location.pathname] || titles['/']
  return <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={21} /></button>
    <div className="topbar-title"><h1>{title}</h1><p>{subtitle}</p></div>
    <div className="topbar-actions"><div className="profile-button" aria-label="Administrator profile"><span className="avatar avatar-admin">A</span><span><strong>Administrator</strong><small>Admin</small></span></div></div>
  </header>
}
