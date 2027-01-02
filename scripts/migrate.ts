import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import postgres from 'postgres'
import { createId } from '../lib/ids.ts'

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL

if (!databaseUrl) {
  console.log('No DATABASE_URL set. Skipping migrations.')
  process.exit(0)
}

const local = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
const sql = postgres(databaseUrl, { max: 1, ssl: local ? false : 'require' })

async function migrate() {
  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  const dir = path.join(process.cwd(), 'migrations')
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const applied = await sql`SELECT id FROM schema_migrations WHERE id = ${file} LIMIT 1`
    if (applied[0]) continue
    const body = readFileSync(path.join(dir, file), 'utf8')
    await sql.begin(async (tx) => {
      await tx.unsafe(body)
      await tx`INSERT INTO schema_migrations (id) VALUES (${file})`
    })
    console.log(`Applied ${file}`)
  }

  const missingTokens = await sql`SELECT id FROM users WHERE unsubscribe_token IS NULL OR unsubscribe_token = ''`
  for (const row of missingTokens) {
    await sql`UPDATE users SET unsubscribe_token = ${createId('unsub_')} WHERE id = ${String(row.id)}`
  }
}

try {
  await migrate()
  console.log('Migrations are up to date.')
} finally {
  await sql.end({ timeout: 5 })
}
