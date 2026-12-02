import { Award, BookOpen, Pencil, TrendingUp } from 'lucide-react'
import usePerformanceController from '../../controllers/usePerformanceController.js'
import { Button, DataTable, ErrorState, FormInput, LoadingState, Modal, PageHeading, SearchBar, TableToolbar } from '../components/UI.jsx'

const initials = (name = '') => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

export default function PerformancePage() {
  const {
    loading, error, load, search, setSearch, failedOnly, setFailedOnly,
    editing, setEditing, marks, setMarks, saving, formError, filtered, average,
    failed, passRate, courseStats, startEditing, updateMarks,
  } = usePerformanceController()

  const columns = [
    { key: 'studentName', label: 'STUDENT', render: (row) => <div className="student-cell"><span className="avatar avatar-lavender">{initials(row.studentName)}</span><span><strong>{row.studentName}</strong><small>STU-{row.studentId}</small></span></div> },
    { key: 'courseName', label: 'COURSE', render: (row) => <div className="department-cell"><span className="course-table-icon"><BookOpen size={16} /></span><span><strong>{row.courseName}</strong><small>Enrolled {row.enrolledOn}</small></span></div> },
    { key: 'marks', label: 'MARKS', render: (row) => <div className="marks-cell"><div className="marks-track"><span className={row.grade === 'F' ? 'marks-failed' : ''} style={{ width: `${row.marks}%` }} /></div><strong className={row.grade === 'F' ? 'fail-text' : ''}>{row.marks}<small>/100</small></strong></div> },
    { key: 'grade', label: 'GRADE', render: (row) => <span className={`grade-badge grade-${row.grade.toLowerCase().replace(/[^a-z0-9-]/g, '')}`}>{row.grade}</span> },
    { key: 'action', label: 'ACTION', render: (row) => <button className="edit-marks" onClick={() => startEditing(row)}><Pencil size={14} /> Update</button> },
  ]

  return <div className="performance-page">
    <PageHeading eyebrow="ACADEMIC INSIGHTS" title="Student performance" description="A clear picture of recorded student results." />
    {loading ? <LoadingState /> : error ? <ErrorState error={error} onRetry={load} /> : <>
      <div className="performance-stats">
        <div className="performance-stat"><span className="perf-stat-icon perf-blue"><TrendingUp size={18} /></span><span><small>Average marks</small><strong>{average}<i>/100</i></strong><em>Across all assessed students</em></span></div>
        <div className="performance-stat"><span className="perf-stat-icon perf-purple"><Award size={18} /></span><span><small>Pass rate</small><strong>{passRate}<i>%</i></strong><em>Students with a passing grade</em></span></div>
        <div className="performance-stat"><span className="perf-stat-icon perf-red"><BookOpen size={18} /></span><span><small>Need attention</small><strong>{failed.toString().padStart(2, '0')}</strong><em>Students below passing marks</em></span></div>
      </div>
      <div className="performance-grid">
        <section className="panel grades-panel"><div className="panel-heading"><div><h2>Student grades</h2><p>Results recorded in the database</p></div><button className={`filter-chip ${failedOnly ? 'selected' : ''}`} onClick={() => setFailedOnly(!failedOnly)}>Failed students <span>{failed}</span></button></div>
          <TableToolbar count={filtered.length}><SearchBar value={search} onChange={setSearch} placeholder="Search students or courses..." /></TableToolbar>
          <DataTable columns={columns} rows={filtered} emptyText="No results match your search." />
        </section>
        <section className="panel course-performance-panel"><div className="panel-heading"><div><h2>Course performance</h2><p>Average marks by course</p></div></div>
          <div className="course-performance-list">{courseStats.map((course, index) => <div className="course-performance-row" key={course.name}><div className="course-performance-meta"><span className={`performance-course-icon icon-${index % 4}`}><BookOpen size={15} /></span><span><strong>{course.name}</strong><small>{course.students} students</small></span><b>{course.average}%</b></div><div className="course-performance-track"><span style={{ width: `${course.average}%` }} /></div></div>)}
            {courseStats.length === 0 && <div className="empty-mini">No course assessments available yet.</div>}
          </div>
          <div className="course-performance-footer"><span><i className="legend-dot" /> Average marks</span><strong>Class overview</strong></div>
        </section>
      </div>
      <div className="performance-note"><span className="note-icon"><Award size={17} /></span><span><strong>Small steps add up.</strong> {failed ? `${failed} student${failed === 1 ? '' : 's'} may benefit from a little extra support this semester.` : 'Your students are all on track — keep up the great work.'}</span></div>
    </>}
    <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Update student marks" subtitle={editing ? `${editing.studentName} · ${editing.courseName}` : ''}>
      <form className="record-form" onSubmit={updateMarks}><FormInput label="Marks (out of 100)" name="marks" value={marks} onChange={(event) => setMarks(event.target.value)} type="number" min={0} max={100} required />
        <p className="grade-hint">The grade will be updated automatically based on the marks entered.</p>{formError && <div className="form-error">{formError}</div>}
        <div className="modal-actions"><Button variant="secondary" type="button" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save marks'}</Button></div>
      </form>
    </Modal>
  </div>
}
