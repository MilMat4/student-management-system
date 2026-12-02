import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../models/api.js'

const gradeFor = (marks) => marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B' : marks >= 60 ? 'C' : marks >= 50 ? 'D' : 'F'

export default function usePerformanceController() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [failedOnly, setFailedOnly] = useState(false)
  const [editing, setEditing] = useState(null)
  const [marks, setMarks] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setRecords(await api.list('performance'))
    } catch (loadError) {
      setError(loadError)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => records.filter((record) =>
    `${record.studentName} ${record.courseName}`.toLowerCase().includes(search.toLowerCase()) &&
    (!failedOnly || record.grade === 'F')), [records, search, failedOnly])
  const average = records.length ? Math.round(records.reduce((sum, item) => sum + Number(item.marks), 0) / records.length) : 0
  const failed = records.filter((record) => record.grade === 'F').length
  const passRate = records.length ? Math.round((records.length - failed) / records.length * 100) : 0
  const courseStats = useMemo(() => {
    const grouped = records.reduce((result, record) => {
      const item = result[record.courseName] || { name: record.courseName, marks: [], students: 0 }
      item.marks.push(Number(record.marks))
      item.students += 1
      result[record.courseName] = item
      return result
    }, {})
    return Object.values(grouped).map((item) => ({ ...item, average: Math.round(item.marks.reduce((sum, mark) => sum + mark, 0) / item.marks.length) })).sort((a, b) => b.average - a.average)
  }, [records])

  const startEditing = (record) => {
    setEditing(record)
    setMarks(String(record.marks))
    setFormError('')
  }

  const updateMarks = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const markValue = Number(marks)
      await api.update('performance', editing.id, { marks: markValue, grade: gradeFor(markValue) })
      setEditing(null)
      await load()
    } catch (saveError) {
      setFormError(saveError.response?.data?.message || saveError.message || 'Could not update marks.')
    } finally {
      setSaving(false)
    }
  }

  return {
    records, loading, error, load, search, setSearch, failedOnly, setFailedOnly,
    editing, setEditing, marks, setMarks, saving, formError, filtered, average,
    failed, passRate, courseStats, startEditing, updateMarks,
  }
}
