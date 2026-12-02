import { ArrowRight, ArrowUpRight, BookOpen, Building2, Database, GraduationCap, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import useDashboardController from '../../controllers/useDashboardController.js'
import { DashboardCard, DataTable, ErrorState, LoadingState, PageHeading } from '../components/UI.jsx'

const shortDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function Dashboard() {
  const { data, error, loading, load, distribution, recent, popular, maxDepartment, totalStudents } = useDashboardController()
  if (loading) return <LoadingState />
  if (error || !data) return <ErrorState error={error} onRetry={load} />

  return <div className="dashboard-page">
    <PageHeading eyebrow="OVERVIEW" title="Academic records at a glance" description="A snapshot of the data currently stored in your database." />
    <div className="stats-grid">
      <DashboardCard label="Total students" value={totalStudents.toLocaleString()} note="registered" icon={Users} tone="blue" />
      <DashboardCard label="Departments" value={data.departments.length.toString().padStart(2, '0')} note="in database" icon={Building2} tone="purple" />
      <DashboardCard label="Courses" value={data.courses.length.toString().padStart(2, '0')} note="in database" icon={BookOpen} tone="orange" />
      <DashboardCard label="Enrollments" value={data.enrollments.length.toLocaleString()} note="records" icon={GraduationCap} tone="green" />
    </div>
    <div className="dashboard-grid">
      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent registrations</h2><p>New students who joined your campus</p></div><Link className="text-link" to="/students">View all <ArrowRight size={15} /></Link></div>
        <DataTable columns={[
          { key: 'name', label: 'STUDENT', render: (student) => <div className="student-cell"><span className={`avatar avatar-${student.color}`}>{student.initials}</span><span><strong>{student.name}</strong><small>#{student.id}</small></span></div> },
          { key: 'department', label: 'DEPARTMENT', render: (student) => <span className="department-text">{student.department}</span> },
          { key: 'admissionDate', label: 'JOINED', render: (student) => <span className="muted-text">{shortDate(student.admissionDate)}</span> },
        ]} rows={recent} emptyText="There are no recent registrations." />
        <div className="panel-footer"><span>Showing latest <strong>{recent.length} registrations</strong></span><Link to="/students">Student directory <ArrowRight size={14} /></Link></div>
      </section>
      <section className="panel distribution-panel"><div className="panel-heading"><div><h2>Students by department</h2><p>A look at your campus community</p></div><Link className="quiet-icon" to="/departments" aria-label="View department details"><ArrowUpRight size={17} /></Link></div>
        <div className="department-bars">{distribution.map((department, index) =>         <div className="bar-row" key={department.id}><div className="bar-meta"><span>{department.name}</span><strong>{department.count.toLocaleString()}</strong></div><div className="bar-track"><div className={`bar-fill bar-${index % 5}`} style={{ width: `${Math.max(9, department.count / maxDepartment * 100)}%` }} /></div></div>)}</div>
        <Link className="distribution-link" to="/departments">Explore departments <ArrowRight size={14} /></Link>
      </section>
    </div>
    <section className="panel popular-panel"><div className="panel-heading"><div><h2>Popular courses</h2><p>Courses with the highest student enrollment</p></div><Link className="text-link" to="/courses">All courses <ArrowRight size={15} /></Link></div>
      <div className="course-grid">{popular.map((course, index) => <Link className="course-card" to="/courses" key={course.id}><div className={`course-art course-art-${index}`}><BookOpen size={22} strokeWidth={1.7} /></div><div className="course-copy"><span>{course.department}</span><strong>{course.name}</strong><small>{course.credits} credits <i>·</i> {course.enrolled} students</small></div><span className="course-arrow"><ArrowUpRight size={16} /></span></Link>)}</div>
    </section>
    <section className="welcome-strip"><div className="welcome-icon"><Database size={19} /></div><div><strong>Connected database</strong><span>Dashboard totals reflect records saved in MySQL.</span></div><div className="welcome-trend"><Database size={16} /> Live records</div></section>
  </div>
}
