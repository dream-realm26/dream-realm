import { createHash, randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import postgres from 'postgres'

const BASE = process.env.TEST_BASE_URL || 'http://localhost:3000'
const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const sql = postgres(DATABASE_URL, { max: 1, ssl: false })
const password = 'limit-test-password'
const passwordHash = await bcrypt.hash(password, 10)

function id(prefix) {
  return `${prefix}${randomBytes(8).toString('hex')}`
}

function hashSubject(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 32)
}

function monthKey(date = new Date()) {
  return date.toISOString().slice(0, 7)
}

function previousMonthKey() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 7)
}

function nextMonthLabel() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function cookieHeader(jar) {
  return Object.entries(jar)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ')
}

function absorbCookies(jar, res) {
  const raw = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
  for (const entry of raw) {
    const pair = entry.split(';')[0]
    const eq = pair.indexOf('=')
    if (eq > 0) jar[pair.slice(0, eq)] = pair.slice(eq + 1)
  }
}

async function signIn(email) {
  const jar = {}
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`)
  absorbCookies(jar, csrfRes)
  const { csrfToken } = await csrfRes.json()
  const body = new URLSearchParams({
    csrfToken,
    email,
    password,
    callbackUrl: `${BASE}/dashboard`,
    json: 'true',
  })
  const loginRes = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: cookieHeader(jar),
    },
    body,
    redirect: 'manual',
  })
  absorbCookies(jar, loginRes)
  if (!jar['next-auth.session-token'] && !jar['__Secure-next-auth.session-token']) {
    throw new Error(`Sign-in failed for ${email}: ${loginRes.status}`)
  }
  return jar
}

async function postJson(path, body, { jar, ip, cookie } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (jar) headers.Cookie = cookieHeader(jar)
  if (cookie) headers.Cookie = cookie
  if (ip) headers['X-Forwarded-For'] = ip
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  const text = await res.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { error: text }
  }
  return { status: res.status, data }
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function seedUser(email, plan) {
  const userId = id('usr_')
  await sql`
    INSERT INTO users (id, email, name, password_hash, plan, created_at)
    VALUES (${userId}, ${email}, ${email}, ${passwordHash}, ${plan}, NOW())
  `
  return userId
}

async function seedDream(userId, tier) {
  const dreamId = id('drm_')
  const result =
    tier === 'seeker'
      ? { tier: 'seeker', title: 'Seeded', overview: 'Seeded', highlightWords: ['water'], symbols: [] }
      : { tier: 'disciple', title: 'Seeded', scriptureAnchor: 'Proverbs 25:2', interpretation: 'Seeded', highlightWords: ['water'], symbols: [] }
  await sql`
    INSERT INTO dreams (id, user_id, title, dream_text, tier, result, created_at)
    VALUES (${dreamId}, ${userId}, ${'Seeded dream'}, ${'I saw a river of light.'}, ${tier}, ${sql.json(result)}, NOW())
  `
  return dreamId
}

async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'none',
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS dreams (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      dream_text TEXT NOT NULL,
      tier TEXT NOT NULL,
      result JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS dream_images (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      dream_id TEXT NOT NULL,
      image_data_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS one_time_passes (
      id TEXT PRIMARY KEY,
      stripe_session_id TEXT UNIQUE NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS ai_usage_counters (
      subject_key TEXT NOT NULL,
      kind TEXT NOT NULL,
      period TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (subject_key, kind, period)
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS ai_inflight (
      lock_key TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  await sql`
    CREATE TABLE IF NOT EXISTS ai_idempotency (
      idem_key TEXT PRIMARY KEY,
      response JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
}

async function main() {
  await ensureSchema()
  const stamp = Date.now()
  const noneEmail = `none-${stamp}@example.com`
  const seekerEmail = `seeker-${stamp}@example.com`
  const discipleEmail = `disciple-${stamp}@example.com`
  const resetEmail = `reset-${stamp}@example.com`

  await sql`SELECT 1`
  const noneId = await seedUser(noneEmail, 'none')
  const seekerId = await seedUser(seekerEmail, 'seeker')
  const discipleId = await seedUser(discipleEmail, 'disciple')
  const resetId = await seedUser(resetEmail, 'disciple')
  const seekerDreamId = await seedDream(seekerId, 'seeker')
  const discipleDreamId = await seedDream(discipleId, 'disciple')
  const resetDreamId = await seedDream(resetId, 'disciple')

  const noneJar = await signIn(noneEmail)
  const seekerJar = await signIn(seekerEmail)
  const discipleJar = await signIn(discipleEmail)
  const resetJar = await signIn(resetEmail)

  const empty = await postJson('/api/interpret', { dream: '   ', tier: 'free' }, { ip: '203.0.113.10' })
  assert(empty.status === 400, `empty dream should 400, got ${empty.status}`)

  const tooLong = await postJson(
    '/api/interpret',
    { dream: 'a'.repeat(4001), tier: 'free' },
    { ip: '203.0.113.10' },
  )
  assert(tooLong.status === 400, `long dream should 400, got ${tooLong.status}`)

  const huge = await postJson('/api/interpret', `{"dream":"${'b'.repeat(21000)}","tier":"free"}`, {
    ip: '203.0.113.10',
  })
  assert(huge.status === 413, `huge body should 413, got ${huge.status}`)

  const unauth = await postJson('/api/interpret', { dream: 'A quiet river.', tier: 'seeker' })
  assert(unauth.status === 401, `unauth seeker should 401, got ${unauth.status}`)

  const noneSeeker = await postJson(
    '/api/interpret',
    { dream: 'A quiet river.', tier: 'seeker' },
    { jar: noneJar },
  )
  assert(noneSeeker.status === 403, `none plan seeker should 403, got ${noneSeeker.status}`)

  const seekerImage = await postJson('/api/dream-image', { dreamId: seekerDreamId }, { jar: seekerJar })
  assert(seekerImage.status === 403, `seeker image should 403, got ${seekerImage.status} ${seekerImage.data.error}`)

  const discipleOnSeekerDream = await postJson(
    '/api/dream-image',
    { dreamId: seekerDreamId },
    { jar: discipleJar },
  )
  const dreamImagesOff =
    discipleOnSeekerDream.status === 503 &&
    String(discipleOnSeekerDream.data.error || discipleOnSeekerDream.data.notice || '')
      .toLowerCase()
      .includes('coming soon')
  if (!dreamImagesOff) {
    assert(discipleOnSeekerDream.status === 404, `image for someone else's dream should 404, got ${discipleOnSeekerDream.status}`)
  }

  const freeIp = `203.0.113.${(stamp % 200) + 20}`
  for (let i = 0; i < 3; i += 1) {
    const free = await postJson(
      '/api/interpret',
      { dream: `Free dream number ${i} about a river.`, tier: 'free' },
      { ip: freeIp },
    )
    assert(free.status === 200 && free.data.result, `free ${i + 1} should succeed, got ${free.status} ${free.data.error}`)
  }
  const freeCap = await postJson(
    '/api/interpret',
    { dream: 'Free dream number 4 about a river.', tier: 'free' },
    { ip: freeIp },
  )
  assert(freeCap.status === 429, `4th free should 429, got ${freeCap.status}`)
  assert(String(freeCap.data.error).includes('3 free interpretations'), `free cap message: ${freeCap.data.error}`)

  const otherIp = await postJson(
    '/api/interpret',
    { dream: 'A different visitor dream.', tier: 'free' },
    { ip: '198.51.100.20' },
  )
  assert(otherIp.status === 200, `other IP should still get a free reading, got ${otherIp.status}`)

  for (let i = 0; i < 5; i += 1) {
    const burst = await postJson(
      '/api/interpret',
      { dream: `Seeker burst ${i} ${stamp}`, tier: 'seeker' },
      { jar: seekerJar },
    )
    assert(burst.status === 200 && burst.data.redirect, `seeker burst ${i + 1} should succeed, got ${burst.status} ${burst.data.error}`)
  }
  const seekerRate = await postJson(
    '/api/interpret',
    { dream: `Seeker burst overflow ${stamp}`, tier: 'seeker' },
    { jar: seekerJar },
  )
  assert(seekerRate.status === 429, `6th seeker request in a minute should 429, got ${seekerRate.status}`)
  assert(String(seekerRate.data.error).toLowerCase().includes('wait a minute'), `rate message: ${seekerRate.data.error}`)

  await sql`
    INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
    VALUES (${`user:${seekerId}`}, ${'interpret_seeker'}, ${monthKey()}, ${30}, NOW())
    ON CONFLICT (subject_key, kind, period) DO UPDATE SET count = 30
  `
  const seekerCapUser = `seeker-cap-${stamp}@example.com`
  const seekerCapId = await seedUser(seekerCapUser, 'seeker')
  const seekerCapJar = await signIn(seekerCapUser)
  await sql`
    INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
    VALUES (${`user:${seekerCapId}`}, ${'interpret_seeker'}, ${monthKey()}, ${30}, NOW())
  `
  const seekerCap = await postJson(
    '/api/interpret',
    { dream: 'Seeker monthly cap dream.', tier: 'seeker' },
    { jar: seekerCapJar },
  )
  assert(seekerCap.status === 429, `seeker monthly cap should 429, got ${seekerCap.status}`)
  assert(String(seekerCap.data.error).includes('30 Seeker interpretations'), `seeker cap message: ${seekerCap.data.error}`)
  assert(String(seekerCap.data.error).includes(nextMonthLabel()), `seeker reset date missing: ${seekerCap.data.error}`)

  const discipleCapEmail = `disciple-cap-${stamp}@example.com`
  const discipleCapId = await seedUser(discipleCapEmail, 'disciple')
  const discipleCapJar = await signIn(discipleCapEmail)
  await sql`
    INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
    VALUES (${`user:${discipleCapId}`}, ${'interpret_disciple'}, ${monthKey()}, ${60}, NOW())
  `
  const discipleCap = await postJson(
    '/api/interpret',
    { dream: 'Disciple monthly cap dream.', tier: 'disciple' },
    { jar: discipleCapJar },
  )
  assert(discipleCap.status === 429, `disciple monthly cap should 429, got ${discipleCap.status}`)
  assert(String(discipleCap.data.error).includes('60 Disciple interpretations'), `disciple cap message: ${discipleCap.data.error}`)

  if (dreamImagesOff) {
    const blockedImage = await postJson('/api/dream-image', { dreamId: discipleDreamId }, { jar: discipleJar })
    assert(blockedImage.status === 503, `dream image should stay off, got ${blockedImage.status}`)
    assert(
      String(blockedImage.data.error || blockedImage.data.notice || '')
        .toLowerCase()
        .includes('coming soon'),
      `dream image off message: ${blockedImage.data.error || blockedImage.data.notice}`,
    )
  } else {
    const firstImage = await postJson('/api/dream-image', { dreamId: discipleDreamId }, { jar: discipleJar })
    assert(firstImage.status === 200 && firstImage.data.imageDataUrl, `first image should succeed, got ${firstImage.status} ${firstImage.data.error}`)
    const replayImage = await postJson('/api/dream-image', { dreamId: discipleDreamId }, { jar: discipleJar })
    assert(replayImage.status === 200, `image double-submit should reuse the recent image, got ${replayImage.status}`)
    assert(replayImage.data.imageDataUrl === firstImage.data.imageDataUrl, 'double-submit should return the same image')

    const imageCapEmail = `image-cap-${stamp}@example.com`
    const imageCapId = await seedUser(imageCapEmail, 'disciple')
    const imageCapJar = await signIn(imageCapEmail)
    const imageCapDream = await seedDream(imageCapId, 'disciple')
    for (let i = 0; i < 10; i += 1) {
      await sql`
        INSERT INTO dream_images (id, user_id, dream_id, image_data_url, created_at)
        VALUES (${id('img_')}, ${imageCapId}, ${imageCapDream}, ${'data:image/png;base64,aaa'}, NOW() - INTERVAL '2 minutes')
      `
    }
    const imageCap = await postJson('/api/dream-image', { dreamId: imageCapDream }, { jar: imageCapJar })
    assert(imageCap.status === 429, `11th image should 429, got ${imageCap.status} ${imageCap.data.error}`)
    assert(String(imageCap.data.error).includes('10 dream images'), `image cap message: ${imageCap.data.error}`)
    assert(String(imageCap.data.error).includes(nextMonthLabel()), `image reset date missing: ${imageCap.data.error}`)

    const imageRateEmail = `image-rate-${stamp}@example.com`
    const imageRateId = await seedUser(imageRateEmail, 'disciple')
    const imageRateJar = await signIn(imageRateEmail)
    const imageRateDreams = []
    for (let i = 0; i < 4; i += 1) imageRateDreams.push(await seedDream(imageRateId, 'disciple'))
    for (let i = 0; i < 3; i += 1) {
      const img = await postJson('/api/dream-image', { dreamId: imageRateDreams[i] }, { jar: imageRateJar })
      assert(img.status === 200, `image burst ${i + 1} should succeed, got ${img.status} ${img.data.error}`)
    }
    const imageRate = await postJson('/api/dream-image', { dreamId: imageRateDreams[3] }, { jar: imageRateJar })
    assert(imageRate.status === 429, `4th image in a minute should 429, got ${imageRate.status}`)
    assert(String(imageRate.data.error).toLowerCase().includes('wait a minute'), `image rate message: ${imageRate.data.error}`)

    await sql`
      INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
      VALUES (${`user:${resetId}`}, ${'image'}, ${previousMonthKey()}, ${10}, NOW())
    `
    const resetImage = await postJson('/api/dream-image', { dreamId: resetDreamId }, { jar: resetJar })
    assert(resetImage.status === 200, `previous-month image usage should reset, got ${resetImage.status} ${resetImage.data.error}`)
  }

  const unpaid = await postJson('/api/interpret', { dream: 'One time dream.', tier: 'one-time' }, { ip: '203.0.113.77' })
  assert(unpaid.status === 402, `unpaid one-time should 402, got ${unpaid.status}`)

  const sessionId = `cs_test_${stamp}`
  await sql`
    INSERT INTO one_time_passes (id, stripe_session_id, used, created_at)
    VALUES (${id('otp_')}, ${sessionId}, ${false}, NOW())
  `
  const oneTimeCookie = `dream_realm_onetime=${sessionId}`
  const oneTime = await postJson(
    '/api/interpret',
    { dream: 'One time purchased dream.', tier: 'one-time' },
    { cookie: oneTimeCookie, ip: '203.0.113.78' },
  )
  assert(oneTime.status === 200 && oneTime.data.result, `paid one-time should succeed, got ${oneTime.status} ${oneTime.data.error}`)
  const oneTimeReplay = await postJson(
    '/api/interpret',
    { dream: 'One time purchased dream.', tier: 'one-time' },
    { cookie: oneTimeCookie, ip: '203.0.113.78' },
  )
  assert(oneTimeReplay.status === 200 && oneTimeReplay.data.result, `retry of the same one-time dream should reuse the report, got ${oneTimeReplay.status}`)
  const oneTimeAgain = await postJson(
    '/api/interpret',
    { dream: 'One time purchased dream again.', tier: 'one-time' },
    { cookie: oneTimeCookie, ip: '203.0.113.78' },
  )
  assert(oneTimeAgain.status === 402, `second one-time use should 402, got ${oneTimeAgain.status}`)
  assert(String(oneTimeAgain.data.error).toLowerCase().includes('already been used'), `one-time message: ${oneTimeAgain.data.error}`)

  const replayFree = await postJson(
    '/api/interpret',
    { dream: 'Free dream number 0 about a river.', tier: 'free' },
    { ip: freeIp },
  )
  assert(replayFree.status === 200 && replayFree.data.result, `repeat free submit should reuse the recent result, got ${replayFree.status}`)

  console.log('All AI limit checks passed.')
  console.log(`Seeded users: ${noneEmail}, ${seekerEmail}, ${discipleEmail}`)
  void noneId
  void hashSubject
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await sql.end({ timeout: 5 })
  })
