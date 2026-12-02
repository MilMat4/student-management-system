import { checkConnection } from '../models/database.js'
import { studentManagementModel } from '../models/studentManagementModel.js'

const resources = new Set(['students', 'departments', 'courses', 'enrollments', 'performance'])
const gradeForMarks = (marks) => marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B' : marks >= 60 ? 'C' : marks >= 50 ? 'D' : 'F'

const ensureResource = (resource) => {
  if (!resources.has(resource)) {
    throw Object.assign(new Error('Unknown resource.'), { status: 404 })
  }
}

const validatePayload = (resource, body, partial = false) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw Object.assign(new Error('Request body must be a JSON object.'), { status: 400 })
  }

  const requiredByResource = {
    students: ['name', 'email', 'phone', 'department', 'admissionDate'],
    departments: ['name', 'hod'],
    courses: ['name', 'department', 'credits'],
    enrollments: ['studentId', 'courseId'],
    performance: ['studentId', 'courseId', 'marks', 'grade'],
  }
  const required = partial && resource === 'performance' ? ['marks', 'grade'] : requiredByResource[resource]
  const missing = required.filter((field) =>
    body[field] === undefined ||
    body[field] === null ||
    (typeof body[field] === 'string' && body[field].trim() === ''))
  if (missing.length) {
    throw Object.assign(new Error(`Required fields are missing: ${missing.join(', ')}.`), { status: 400 })
  }
  const textFields = {
    students: ['name', 'email', 'phone', 'department', 'admissionDate'],
    departments: ['name', 'hod'],
    courses: ['name', 'department'],
    enrollments: [],
    performance: ['grade'],
  }
  const invalidText = textFields[resource].filter((field) => typeof body[field] !== 'string')
  if (invalidText.length) {
    throw Object.assign(new Error(`Fields must be text: ${invalidText.join(', ')}.`), { status: 400 })
  }
  if (resource === 'courses' && (
    typeof body.credits === 'boolean' ||
    !Number.isInteger(Number(body.credits)) ||
    Number(body.credits) < 1 ||
    Number(body.credits) > 8
  )) {
    throw Object.assign(new Error('Course credits must be a whole number between 1 and 8.'), { status: 400 })
  }
  if (resource === 'performance') {
    const marks = Number(body.marks)
    if (typeof body.marks === 'boolean' || !Number.isInteger(marks) || marks < 0 || marks > 100) {
      throw Object.assign(new Error('Marks must be a whole number between 0 and 100.'), { status: 400 })
    }
    if (body.grade !== gradeForMarks(marks)) {
      throw Object.assign(new Error(`Grade must match the marks; ${marks} marks corresponds to grade ${gradeForMarks(marks)}.`), { status: 400 })
    }
  }
  if (resource === 'students') {
    const date = new Date(`${body.admissionDate}T00:00:00.000Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.admissionDate) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== body.admissionDate) {
      throw Object.assign(new Error('Admission date must be a valid date in YYYY-MM-DD format.'), { status: 400 })
    }
  }
}

export async function health(req, res, next) {
  try {
    await checkConnection()
    res.json({ status: 'ok', database: process.env.DB_NAME || 'student_management' })
  } catch (error) {
    error.status = 503
    next(error)
  }
}

export async function list(req, res, next) {
  try {
    ensureResource(req.params.resource)
    const records = await studentManagementModel.listRecords(req.params.resource)
    res.json(records)
  } catch (error) {
    next(error)
  }
}

export async function get(req, res, next) {
  try {
    ensureResource(req.params.resource)
    res.json(await studentManagementModel.getRecord(req.params.resource, req.params.id))
  } catch (error) {
    next(error)
  }
}

export async function create(req, res, next) {
  try {
    ensureResource(req.params.resource)
    validatePayload(req.params.resource, req.body)
    res.status(201).json(await studentManagementModel.createRecord(req.params.resource, req.body))
  } catch (error) {
    next(error)
  }
}

export async function update(req, res, next) {
  try {
    ensureResource(req.params.resource)
    validatePayload(req.params.resource, req.body, true)
    res.json(await studentManagementModel.updateRecord(req.params.resource, req.params.id, req.body))
  } catch (error) {
    next(error)
  }
}

export async function remove(req, res, next) {
  try {
    ensureResource(req.params.resource)
    res.json(await studentManagementModel.deleteRecord(req.params.resource, req.params.id))
  } catch (error) {
    next(error)
  }
}
