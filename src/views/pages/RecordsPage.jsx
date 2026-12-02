import { Pencil, Trash2, Users, BookOpen, Building2, ClipboardList } from 'lucide-react'
import useRecordsController from '../../controllers/useRecordsController.js'
import { AddButton, Button, ConfirmationDialog, DataTable, ErrorState, FormInput, LoadingState, Modal, PageHeading, Pagination, SearchBar, TableToolbar } from '../components/UI.jsx'

const initialsFromName = (name = '') => String(name || '').split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
const formatDate = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
const fallbackColors = ['lavender', 'peach', 'mint', 'rose', 'blue', 'yellow']

const definitions = {
  students: {
    icon: Users, singular: 'student', filter: 'department',
    fields: [
      { name: 'name', label: 'Full name', required: true, placeholder: 'e.g. Taylor Morgan' },
      { name: 'email', label: 'Email address', required: true, type: 'email', placeholder: 'student@campus.edu' },
      { name: 'phone', label: 'Phone number', required: true, type: 'tel', placeholder: '+1 (555) 000-0000' },
      { name: 'department', label: 'Department', required: true },
      { name: 'admissionDate', label: 'Admission date', required: true, type: 'date' },
    ],
    search: (row, value) => `${row.name} ${row.email}`.toLowerCase().includes(value),
    columns: [
      { key: 'id', label: 'STUDENT ID', render: (row) => <span className="id-text">STU-{row.id}</span> },
      { key: 'name', label: 'STUDENT', render: (row) => <div className="student-cell"><span className={`avatar avatar-${row.color || fallbackColors[row.id % fallbackColors.length]}`}>{row.initials || initialsFromName(row.name)}</span><span><strong>{row.name}</strong><small>{row.email}</small></span></div> },
      { key: 'phone', label: 'PHONE', render: (row) => <span className="muted-text">{row.phone}</span> },
      { key: 'department', label: 'DEPARTMENT', render: (row) => <span className="department-text">{row.department}</span> },
      { key: 'admissionDate', label: 'ADMISSION DATE', render: (row) => <span className="muted-text">{formatDate(row.admissionDate)}</span> },
    ],
  },
  departments: {
    icon: Building2, singular: 'department',
    search: (row, value) => `${row.name} ${row.hod}`.toLowerCase().includes(value),
    fields: [
      { name: 'name', label: 'Department name', required: true, placeholder: 'e.g. Computer Science' },
      { name: 'hod', label: 'Head of department', required: true, placeholder: 'e.g. Dr. Taylor Morgan' },
    ],
    columns: [
      { key: 'name', label: 'DEPARTMENT', render: (row) => <div className="department-cell"><span className="department-icon"><Building2 size={17} /></span><span><strong>{row.name}</strong><small>Academic department</small></span></div> },
      { key: 'hod', label: 'HEAD OF DEPARTMENT', render: (row) => <div className="person-cell"><span className="avatar avatar-lavender">{initialsFromName(row.hod)}</span><strong>{row.hod}</strong></div> },
      { key: 'students', label: 'STUDENTS', render: (row) => <span className="count-pill">{row.students || 0} students</span> },
    ],
  },
  courses: {
    icon: BookOpen, singular: 'course', filter: 'department',
    fields: [
      { name: 'name', label: 'Course name', required: true, placeholder: 'e.g. Introduction to Psychology' },
      { name: 'department', label: 'Department', required: true },
      { name: 'credits', label: 'Credits', required: true, type: 'number', min: 1, max: 8, placeholder: '3' },
    ],
    search: (row, value) => `${row.name} ${row.department} ${row.id}`.toLowerCase().includes(value),
    columns: [
      { key: 'id', label: 'COURSE ID', render: (row) => <span className="id-text">{row.id}</span> },
      { key: 'name', label: 'COURSE', render: (row) => <div className="department-cell"><span className="course-table-icon"><BookOpen size={16} /></span><span><strong>{row.name}</strong><small>{row.enrolled || 0} students enrolled</small></span></div> },
      { key: 'department', label: 'DEPARTMENT', render: (row) => <span className="department-text">{row.department}</span> },
      { key: 'credits', label: 'CREDITS', render: (row) => <span className="count-pill">{row.credits} credits</span> },
    ],
  },
  enrollments: {
    icon: ClipboardList, singular: 'enrollment',
    fields: [
      { name: 'studentId', label: 'Student', required: true, options: [] },
      { name: 'courseId', label: 'Course', required: true, options: [] },
    ],
    search: (row, value) => `${row.studentName} ${row.courseName} ${row.courseId}`.toLowerCase().includes(value),
    columns: [
      { key: 'studentName', label: 'STUDENT', render: (row) => <div className="student-cell"><span className="avatar avatar-blue">{initialsFromName(row.studentName)}</span><span><strong>{row.studentName}</strong><small>STU-{row.studentId}</small></span></div> },
      { key: 'courseName', label: 'COURSE', render: (row) => <div className="department-cell"><span className="course-table-icon"><BookOpen size={16} /></span><span><strong>{row.courseName}</strong><small>{row.courseId}</small></span></div> },
      { key: 'enrolledOn', label: 'ENROLLED ON', render: (row) => <span className="muted-text">{formatDate(row.enrolledOn)}</span> },
      { key: 'status', label: 'STATUS', render: (row) => <span className="status-pill"><i />{row.status}</span> },
    ],
  },
}

const sectionTitles = {
  students: 'Student directory',
  departments: 'Academic departments',
  courses: 'Course catalog',
  enrollments: 'Course registrations',
}

export default function RecordsPage({ resource, title, subtitle }) {
  const definition = definitions[resource]
  const controller = useRecordsController({ resource, definition })
  const {
    rows, loading, error, load, search, setSearch, filter, setFilter,
    studentFilter, setStudentFilter, courseFilter, setCourseFilter,
    page, setPage, modalOpen, setModalOpen, editing, deleting, setDeleting,
    saving, auxiliary, form, formError, requestError, setRequestError,
    fields, filtered, pages, visibleRows, openNew, openEdit, handleChange, save, remove,
  } = controller
  const Icon = definition.icon

  return <div className="records-page">
    <PageHeading eyebrow="CAMPUS DIRECTORY" title={title} description={subtitle} action={<AddButton onClick={openNew}>{resource === 'students' ? 'Add student' : `Add ${definition.singular}`}</AddButton>} />
    {requestError && <div className="inline-error">{requestError}<button onClick={() => setRequestError('')}>Dismiss</button></div>}
    <section className="panel records-panel">
      <div className="records-panel-heading"><div className={`records-icon records-icon-${resource}`}><Icon size={19} /></div><div><h2>{sectionTitles[resource]}</h2><p>View and manage your {definition.singular} records</p></div><span className="records-count">{rows.length} total</span></div>
      <TableToolbar count={filtered.length}>
        <SearchBar value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder={resource === 'students' ? 'Search name or email...' : resource === 'departments' ? 'Search departments...' : resource === 'enrollments' ? 'Search student or course...' : 'Search courses...'} />
        {definition.filter && <select className="filter-select" value={filter} onChange={(event) => { setFilter(event.target.value); setPage(1) }} aria-label="Filter by department"><option value="all">All departments</option>{auxiliary.departments.map((department) => <option value={department.name} key={department.id}>{department.name}</option>)}</select>}
        {resource === 'enrollments' && <>
          <select className="filter-select" value={studentFilter} onChange={(event) => { setStudentFilter(event.target.value); setPage(1) }} aria-label="Filter by student"><option value="">All students</option>{auxiliary.students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select>
          <select className="filter-select" value={courseFilter} onChange={(event) => { setCourseFilter(event.target.value); setPage(1) }} aria-label="Filter by course"><option value="">All courses</option>{auxiliary.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select>
        </>}
      </TableToolbar>
      {loading ? <LoadingState /> : error ? <ErrorState error={error} onRetry={load} /> : <DataTable columns={definition.columns} rows={visibleRows} renderActions={(row) => <div className="row-actions">{resource !== 'enrollments' && <button aria-label={`Edit ${definition.singular}`} onClick={() => openEdit(row)}><Pencil size={15} /></button>}<button className="delete-action" aria-label={`Delete ${definition.singular}`} onClick={() => { setDeleting(row); setRequestError('') }}><Trash2 size={15} /></button></div>} emptyText={search || filter !== 'all' || studentFilter || courseFilter ? 'Try adjusting your search or filters.' : `No ${definition.singular} records have been added yet.`} />}
      {!loading && !error && <Pagination page={page} pages={pages} total={filtered.length} pageSize={7} onPageChange={setPage} />}
    </section>
    <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${definition.singular}`} subtitle={editing ? 'Update the details below and save your changes.' : `Fill in the details to add ${definition.singular === 'enrollment' ? 'an' : 'a'} ${definition.singular} record.`}>
      <form className="record-form" onSubmit={save}><div className="form-grid">{fields.map((field) => <FormInput key={field.name} {...field} value={form[field.name]} onChange={handleChange} />)}</div>
        {formError && <div className="form-error">{formError}</div>}{requestError && <div className="form-error">{requestError}</div>}
        <div className="modal-actions"><Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : `Add ${definition.singular}`}</Button></div>
      </form>
    </Modal>
    <ConfirmationDialog open={Boolean(deleting)} title={`Delete ${definition.singular}?`} message={`This will permanently remove ${deleting?.name || deleting?.studentName || deleting?.courseName || 'this record'}. This action can’t be undone.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={saving} />
  </div>
}
