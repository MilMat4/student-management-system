import { pool } from './database.js'

const notFound = (message) => Object.assign(new Error(message), { status: 404 })
const invalid = (message) => Object.assign(new Error(message), { status: 400 })
const colors = ['lavender', 'peach', 'mint', 'rose', 'blue', 'yellow']
const splitName = (value) => {
  const [firstName, ...lastParts] = String(value || '').trim().split(/\s+/)
  return { firstName, lastName: lastParts.join(' ') || null }
}
const idValue = (value, label) => {
  const id = Number(value)
  if (typeof value === 'boolean' || value === null || value === '' || !Number.isInteger(id) || id < 1) {
    throw invalid(`${label} must be a positive number.`)
  }
  return id
}

const departmentIdFor = async (name) => {
  const [rows] = await pool.execute('SELECT department_id FROM departments WHERE department_name = ?', [name])
  if (!rows.length) throw invalid(`Department "${name}" was not found.`)
  return rows[0].department_id
}

const queries = {
  students: `SELECT s.student_id AS id,
      TRIM(CONCAT_WS(' ', s.first_name, NULLIF(s.last_name, ''))) AS name,
      s.email, s.phone, d.department_name AS department,
      DATE_FORMAT(s.admission_date, '%Y-%m-%d') AS admissionDate
    FROM students s LEFT JOIN departments d ON d.department_id = s.department_id
    ORDER BY s.student_id DESC`,
  departments: `SELECT d.department_id AS id, d.department_name AS name, d.hod_name AS hod,
      COUNT(s.student_id) AS students
    FROM departments d LEFT JOIN students s ON s.department_id = d.department_id
    GROUP BY d.department_id, d.department_name, d.hod_name ORDER BY d.department_id`,
  courses: `SELECT CAST(c.course_id AS CHAR) AS id, c.course_name AS name,
      d.department_name AS department, c.credits, COUNT(e.enrollment_id) AS enrolled
    FROM courses c LEFT JOIN departments d ON d.department_id = c.department_id
    LEFT JOIN enrollments e ON e.course_id = c.course_id
    GROUP BY c.course_id, c.course_name, d.department_name, c.credits ORDER BY c.course_id DESC`,
  enrollments: `SELECT e.enrollment_id AS id, e.student_id AS studentId,
      TRIM(CONCAT_WS(' ', s.first_name, NULLIF(s.last_name, ''))) AS studentName,
      CAST(e.course_id AS CHAR) AS courseId, c.course_name AS courseName,
      DATE_FORMAT(e.enrollment_date, '%Y-%m-%d') AS enrolledOn,
      CASE WHEN e.marks IS NOT NULL OR e.grade IS NOT NULL THEN 'Completed' ELSE 'Active' END AS status
    FROM enrollments e JOIN students s ON s.student_id = e.student_id
    JOIN courses c ON c.course_id = e.course_id ORDER BY e.enrollment_id DESC`,
  performance: `SELECT e.enrollment_id AS id, e.student_id AS studentId,
      TRIM(CONCAT_WS(' ', s.first_name, NULLIF(s.last_name, ''))) AS studentName,
      CAST(e.course_id AS CHAR) AS courseId, c.course_name AS courseName,
      DATE_FORMAT(e.enrollment_date, '%Y-%m-%d') AS enrolledOn,
      e.marks, COALESCE(e.grade, '—') AS grade
    FROM enrollments e JOIN students s ON s.student_id = e.student_id
    JOIN courses c ON c.course_id = e.course_id
    WHERE e.marks IS NOT NULL ORDER BY e.enrollment_id DESC`,
}

const listRecords = async (resource) => {
  const [rows] = await pool.query(queries[resource])
  if (resource !== 'students') return rows
  return rows.map((row) => ({
    ...row,
    initials: row.name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase(),
    color: colors[Number(row.id) % colors.length],
  }))
}

const getRecord = async (resource, id) => {
  const row = (await listRecords(resource)).find((record) => String(record.id) === String(id))
  if (!row) throw notFound('Record not found.')
  return row
}

const createRecord = async (resource, body) => {
  let insert
  if (resource === 'departments') {
    ;[insert] = await pool.execute(
      'INSERT INTO departments (department_name, hod_name) VALUES (?, ?)',
      [body.name, body.hod],
    )
  } else if (resource === 'students') {
    const departmentId = await departmentIdFor(body.department)
    const { firstName, lastName } = splitName(body.name)
    ;[insert] = await pool.execute(
      `INSERT INTO students (first_name, last_name, email, phone, department_id, admission_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, body.email, body.phone, departmentId, body.admissionDate],
    )
  } else if (resource === 'courses') {
    const departmentId = await departmentIdFor(body.department)
    ;[insert] = await pool.execute(
      'INSERT INTO courses (course_name, credits, department_id) VALUES (?, ?, ?)',
      [body.name, Number(body.credits), departmentId],
    )
  } else if (resource === 'enrollments' || resource === 'performance') {
    const studentId = idValue(body.studentId, 'Student ID')
    const courseId = idValue(body.courseId, 'Course ID')
    if (resource === 'enrollments') {
      ;[insert] = await pool.execute(
        'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
        [studentId, courseId],
      )
    } else {
      ;[insert] = await pool.execute(
        'INSERT INTO enrollments (student_id, course_id, marks, grade) VALUES (?, ?, ?, ?)',
        [studentId, courseId, Number(body.marks), body.grade],
      )
    }
  }
  return getRecord(resource, insert.insertId)
}

const updateRecord = async (resource, id, body) => {
  if (resource === 'departments') {
    await pool.execute('UPDATE departments SET department_name = ?, hod_name = ? WHERE department_id = ?', [body.name, body.hod, id])
  } else if (resource === 'students') {
    const departmentId = await departmentIdFor(body.department)
    const { firstName, lastName } = splitName(body.name)
    await pool.execute(
      `UPDATE students SET first_name = ?, last_name = ?, email = ?, phone = ?,
       department_id = ?, admission_date = ? WHERE student_id = ?`,
      [firstName, lastName, body.email, body.phone, departmentId, body.admissionDate, id],
    )
  } else if (resource === 'courses') {
    const departmentId = await departmentIdFor(body.department)
    await pool.execute(
      'UPDATE courses SET course_name = ?, credits = ?, department_id = ? WHERE course_id = ?',
      [body.name, Number(body.credits), departmentId, id],
    )
  } else if (resource === 'performance') {
    const marks = Number(body.marks)
    if (!Number.isInteger(marks) || marks < 0 || marks > 100) throw invalid('Marks must be a whole number between 0 and 100.')
    await pool.execute('UPDATE enrollments SET marks = ?, grade = ? WHERE enrollment_id = ?', [marks, body.grade, id])
  } else {
    throw invalid('Enrollments cannot be edited; remove the enrollment and create it again.')
  }
  return getRecord(resource, id)
}

const deleteKeys = {
  students: 'student_id',
  departments: 'department_id',
  courses: 'course_id',
  enrollments: 'enrollment_id',
  performance: 'enrollment_id',
}

const deleteRecord = async (resource, id) => {
  const table = resource === 'performance' ? 'enrollments' : resource
  const [result] = await pool.execute(`DELETE FROM ${table} WHERE ${deleteKeys[resource]} = ?`, [id])
  if (!result.affectedRows) throw notFound('Record not found.')
  return { id }
}

export const studentManagementModel = {
  listRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
}
