import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../models/api.js'

export default function useDashboardController() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [students, departments, courses, enrollments, performance] = await Promise.all(['students', 'departments', 'courses', 'enrollments', 'performance'].map(api.list))
      setData({ students, departments, courses, enrollments, performance })
    } catch (requestError) {
      setError(requestError)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const distribution = useMemo(() => {
    if (!data) return []
    return data.departments.map((department) => ({
      ...department,
      count: Number(department.students) || 0,
    })).sort((a, b) => b.count - a.count)
  }, [data])

  const recent = useMemo(() => data ? [...data.students].sort((a, b) => (b.admissionDate || '').localeCompare(a.admissionDate || '')).slice(0, 5) : [], [data])
  const popular = useMemo(() => data ? [...data.courses].sort((a, b) => Number(b.enrolled) - Number(a.enrolled)).slice(0, 4) : [], [data])
  const maxDepartment = Math.max(...distribution.map((item) => item.count), 1)
  const totalStudents = data?.students.length || 0

  return { data, error, loading, load, distribution, recent, popular, maxDepartment, totalStudents }
}
