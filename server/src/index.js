import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import db from './db.js'

const app = express()
const port = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

function formatAssignment(row) {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    className: row.class_name,
    dueDate: row.due_date,
    description: row.description,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function validateAssignment(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const className = typeof body.className === 'string' ? body.className.trim() : ''
  const dueDate = typeof body.dueDate === 'string' ? body.dueDate : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(Date.parse(`${dueDate}T00:00:00`))

  if (!title || !className || !validDate) {
    return { error: 'Assignment name, class, and a valid due date are required.' }
  }
  if (title.length > 120 || className.length > 80 || description.length > 1000) {
    return { error: 'Please keep the name, class, and description within the allowed lengths.' }
  }
  return {
    value: {
      title,
      className,
      dueDate,
      description,
      completed: body.completed ? 1 : 0
    }
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/assignments', (req, res) => {
  const { className, status } = req.query
  let sql = 'SELECT * FROM assignments'
  const conditions = []
  const params = {}

  if (typeof className === 'string' && className !== '') {
    conditions.push('class_name = @className')
    params.className = className
  }
  if (status === 'complete') conditions.push('completed = 1')
  if (status === 'incomplete') conditions.push('completed = 0')
  if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`
  sql += ' ORDER BY due_date ASC, id DESC'

  const rows = db.prepare(sql).all(params)
  res.json(rows.map(formatAssignment))
})

app.get('/api/assignments/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM assignments WHERE id = ?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Assignment not found.' })
  res.json(formatAssignment(row))
})

app.post('/api/assignments', (req, res) => {
  const result = validateAssignment(req.body)
  if (result.error) return res.status(400).json({ error: result.error })

  const info = db.prepare(`
    INSERT INTO assignments (title, class_name, due_date, description, completed)
    VALUES (@title, @className, @dueDate, @description, @completed)
  `).run(result.value)
  const created = db.prepare('SELECT * FROM assignments WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json(formatAssignment(created))
})

app.put('/api/assignments/:id', (req, res) => {
  const result = validateAssignment(req.body)
  if (result.error) return res.status(400).json({ error: result.error })

  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM assignments WHERE id = ?').get(id)
  if (!existing) return res.status(404).json({ error: 'Assignment not found.' })

  db.prepare(`
    UPDATE assignments
    SET title = @title, class_name = @className, due_date = @dueDate,
        description = @description, completed = @completed, updated_at = CURRENT_TIMESTAMP
    WHERE id = @id
  `).run({ ...result.value, id })
  res.json(formatAssignment(db.prepare('SELECT * FROM assignments WHERE id = ?').get(id)))
})

app.patch('/api/assignments/:id/complete', (req, res) => {
  const id = Number(req.params.id)
  const result = db.prepare(`
    UPDATE assignments
    SET completed = CASE completed WHEN 1 THEN 0 ELSE 1 END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(id)
  if (!result.changes) return res.status(404).json({ error: 'Assignment not found.' })
  res.json(formatAssignment(db.prepare('SELECT * FROM assignments WHERE id = ?').get(id)))
})

app.delete('/api/assignments/:id', (req, res) => {
  const result = db.prepare('DELETE FROM assignments WHERE id = ?').run(Number(req.params.id))
  if (!result.changes) return res.status(404).json({ error: 'Assignment not found.' })
  res.status(204).end()
})

app.get('/api/classes', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT class_name FROM assignments ORDER BY class_name').all()
  res.json(rows.map(row => row.class_name))
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

app.listen(port, () => {
  console.log(`Student Work Organizer API running at http://localhost:${port}`)
})
