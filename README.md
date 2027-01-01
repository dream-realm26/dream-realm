# Dream Realm

Biblical dream mapping platform.

## Deploy
Import this repo into Vercel and set Framework Preset to Next.js.

See [SETUP.md](./SETUP.md) for the database, sign-in, Stripe, AI Gateway, and usage-limit settings.

## Scripture lookups and local backup

Paid mappings look up King James Version passages, cross-references, and Hebrew or Greek Strong’s words through [Bible Graphe](https://www.biblegraphe.com). No Bible Graphe API key is needed.

If Bible Graphe is down, or a result is not labeled KJV, the site uses a local copy in Postgres. Load that copy after `DATABASE_URL` is set:

```
npm run import:bible
```

The import downloads the public-domain KJV text from eBible.org, the STEPBible TBESH and TBESG lexicons, and the OpenBible.info cross-references. It is safe to run more than once. The tables are also created automatically the first time the site uses the database. If you prefer to create them yourself, run `migrations/011_bible_lookup.sql`.

Until the import has been run, mappings still work while Bible Graphe is available. After a failed lookup with no local copy, the member sees: “Scripture lookup is briefly unavailable. Please try again in a few minutes.” That failed mapping is not counted against the usage limit.

## AI usage limits

`/api/interpret` and `/api/dream-image` enforce server-side caps before any paid model call. Counters live in Postgres so they work on Vercel serverless. Every limit can be changed with an environment variable; the defaults are:

| Limit | Default | Env var |
| --- | --- | --- |
| Dream text length | 4000 characters | `LIMIT_DREAM_TEXT_MAX` |
| Request body size | 20000 bytes | `LIMIT_REQUEST_BODY_BYTES` |
| Free mappings | 3 per IP per UTC day | `LIMIT_INTERPRET_FREE_DAILY` |
| Seeker mappings | 30 per member per UTC month | `LIMIT_INTERPRET_SEEKER_MONTHLY` |
| Disciple mappings | 60 per member per UTC month | `LIMIT_INTERPRET_DISCIPLE_MONTHLY` |
| One-time report | 1 mapping per $20 purchase | `LIMIT_INTERPRET_ONETIME` |
| Disciple Dream Images | 10 per member per UTC month | `LIMIT_IMAGE_MONTHLY` |
| Mapping burst | 5 per minute | `RATE_LIMIT_INTERPRET_PER_MINUTE` |
| Dream Image burst | 3 per minute | `RATE_LIMIT_IMAGE_PER_MINUTE` |

The plans page does not publish mapping counts, so the Seeker, Disciple, and free numbers above are the defaults chosen for launch. Dream Images stay at 10 per month, matching the current Disciple copy.

Dream Images are currently off. The on/off switch is `DREAM_IMAGES_ENABLED` in `lib/dream-images.ts` (default `false`). The environment variable `DREAM_IMAGES_ENABLED` can override that constant. While the feature is off, the Disciple mapping page shows a disabled Coming soon button and `/api/dream-image` returns a coming-soon response.

Also set a Vercel AI Gateway spend budget and leave auto top-up off.