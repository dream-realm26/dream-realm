# Dream Realm

Biblical dream interpretation platform.

## Deploy
Import this repo into Vercel and set Framework Preset to Next.js.

See [SETUP.md](./SETUP.md) for the database, sign-in, Stripe, AI Gateway, and usage-limit settings.

## AI usage limits

`/api/interpret` and `/api/dream-image` enforce server-side caps before any paid model call. Counters live in Postgres so they work on Vercel serverless. Every limit can be changed with an environment variable; the defaults are:

| Limit | Default | Env var |
| --- | --- | --- |
| Dream text length | 4000 characters | `LIMIT_DREAM_TEXT_MAX` |
| Request body size | 20000 bytes | `LIMIT_REQUEST_BODY_BYTES` |
| Free interpretations | 3 per IP per UTC day | `LIMIT_INTERPRET_FREE_DAILY` |
| Seeker interpretations | 30 per member per UTC month | `LIMIT_INTERPRET_SEEKER_MONTHLY` |
| Disciple interpretations | 60 per member per UTC month | `LIMIT_INTERPRET_DISCIPLE_MONTHLY` |
| One-time report | 1 reading per $20 purchase | `LIMIT_INTERPRET_ONETIME` |
| Disciple Dream Images | 10 per member per UTC month | `LIMIT_IMAGE_MONTHLY` |
| Interpretation burst | 5 per minute | `RATE_LIMIT_INTERPRET_PER_MINUTE` |
| Dream Image burst | 3 per minute | `RATE_LIMIT_IMAGE_PER_MINUTE` |

The plans page does not publish interpretation counts, so the Seeker, Disciple, and free numbers above are the defaults chosen for launch. Dream Images stay at 10 per month, matching the current Disciple copy.

Also set a Vercel AI Gateway spend budget and leave auto top-up off.