import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

const databaseFile = process.env.DATABASE_FILE || './data/student-work-organizer.sqlite'
const absoluteDatabaseFile = path.resolve(process.cwd(), databaseFile)
fs.mkdirSync(path.dirname(absoluteDatabaseFile), { recursive: true })

const db = new Database(absoluteDatabaseFile)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

export default db
