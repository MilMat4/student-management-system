import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../models/api.js'

const PAGE_SIZE = 7
const localDate = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default function useRecordsController({ resource, definition }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [studentFilter, setStudentFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const [auxiliary, setAuxiliary] = useState({ students: [], courses: [], departments: [] })
  const [form, setForm] = useState({})
  const [formError, setFormError] = useState('')
  const [requestError, setRequestError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const fetched = await api.list(resource)
      setRows(fetched)
      if (resource === 'enrollments') {
        const [students, courses] = await Promise.all([api.list('students'), api.list('courses')])
        setAuxiliary((current) => ({ ...current, students, courses }))
      } else if (resource === 'students' || resource === 'courses') {
        const departments = await api.list('departments')
        setAuxiliary((current) => ({ ...current, departments }))
      }
    } catch (loadError) {
      setError(loadError)
    } finally {
      setLoading(false)
    }
  }, [resource])

  useEffect(() => { load() }, [load])

  const fields = useMemo(() => definition.fields.map((field) => {
    if (resource === 'enrollments' && field.name === 'studentId') {
      return { ...field, options: auxiliary.students.map((student) => ({ value: String(student.id), label: `${student.name} · STU-${student.id}` })) }
    }
    if (resource === 'enrollments' && field.name === 'courseId') {
      return { ...field, options: auxiliary.courses.map((course) => ({ value: course.id, label: `${course.name} · ${course.id}` })) }
    }
    if ((resource === 'students' || resource === 'courses') && field.name === 'department') {
      return { ...field, options: auxiliary.departments.map((department) => ({ value: department.name, label: department.name })) }
    }
    return field
  }), [definition.fields, resource, auxiliary])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return rows.filter((row) => (!definition.search || definition.search(row, query)) &&
      (!definition.filter || filter === 'all' || row[definition.filter] === filter) &&
      (!studentFilter || String(row.studentId) === studentFilter) &&
      (!courseFilter || row.courseId === courseFilter))
  }, [rows, search, filter, studentFilter, courseFilter, definition])
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visibleRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    setPage((current) => Math.min(current, pages))
  }, [pages])

  const openNew = () => {
    setEditing(null)
    setForm({ admissionDate: localDate() })
    setRequestError('')
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (record) => {
    setEditing(record)
    setForm(Object.fromEntries(definition.fields.map((field) => [field.name, record[field.name] ?? ''])))
    setRequestError('')
    setFormError('')
    setModalOpen(true)
  }

  const handleChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setRequestError('')
    try {
      let payload = { ...form }
      if (resource === 'courses') payload.credits = Number(payload.credits)
      if (resource === 'enrollments') {
        payload = { studentId: Number(payload.studentId), courseId: Number(payload.courseId) }
      }
      if (editing) await api.update(resource, editing.id, payload)
      else await api.create(resource, payload)
      setModalOpen(false)
      await load()
    } catch (saveError) {
      const message = saveError.response?.data?.message || saveError.message || 'Please try again.'
      if (saveError.response?.status === 409) setFormError(message)
      else setRequestError(message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setSaving(true)
    setRequestError('')
    try {
      await api.remove(resource, deleting.id)
      setDeleting(null)
      await load()
    } catch (removeError) {
      setRequestError(removeError.response?.data?.message || removeError.message || 'Unable to delete this record.')
    } finally {
      setSaving(false)
    }
  }

  return {
    rows, loading, error, load, search, setSearch, filter, setFilter,
    studentFilter, setStudentFilter, courseFilter, setCourseFilter,
    page, setPage, modalOpen, setModalOpen, editing, deleting, setDeleting,
    saving, auxiliary, form, setForm, formError, requestError, setRequestError,
    fields, filtered, pages, visibleRows, openNew, openEdit, handleChange, save, remove,
  }
}
