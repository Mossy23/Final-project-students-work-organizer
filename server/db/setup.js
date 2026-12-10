import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import { seedDatabase } from './seed.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const databaseFile = process.env.DATABASE_FILE || './data/student-work-organizer.sqlite'
const absoluteDatabaseFile = path.resolve(process.cwd(), databaseFile)
fs.mkdirSync(path.dirname(absoluteDatabaseFile), { recursive: true })

const db = new Database(absoluteDatabaseFile)
db.pragma('journal_mode = WAL')
const schema = fs.readFileSync(path.join(here, 'schema.sql'), 'utf8')
db.exec(schema)
seedDatabase(db)
console.log(`Database ready: ${absoluteDatabaseFile}`)
db.close()
