import 'dotenv/config'
import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_management',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  decimalNumbers: true,
})

const requiredColumns = {
  departments: ['department_id', 'department_name', 'hod_name'],
  students: ['student_id', 'first_name', 'last_name', 'email', 'phone', 'department_id', 'admission_date'],
  courses: ['course_id', 'course_name', 'credits', 'department_id'],
  enrollments: ['enrollment_id', 'student_id', 'course_id', 'enrollment_date', 'marks', 'grade'],
}

export async function validateSchema() {
  const [columns] = await pool.execute(
    `SELECT TABLE_NAME AS tableName, COLUMN_NAME AS columnName
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN (?, ?, ?, ?)`,
    Object.keys(requiredColumns),
  )
  const available = new Map()
  for (const column of columns) {
    if (!available.has(column.tableName)) available.set(column.tableName, new Set())
    available.get(column.tableName).add(column.columnName)
  }
  const missing = Object.entries(requiredColumns).flatMap(([table, expected]) =>
    expected.filter((column) => !available.get(table)?.has(column)).map((column) => `${table}.${column}`))
  if (missing.length) {
    throw new Error(`The database is missing required columns: ${missing.join(', ')}`)
  }
}

export async function checkConnection() {
  await pool.query('SELECT 1')
  await validateSchema()
}
