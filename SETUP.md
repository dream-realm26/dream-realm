# Dream Realm setup (Vercel)

The site can build and open before these services are connected. Paid buttons will say **Payments are not set up yet** until Stripe is added. Follow these steps in order.

## 1. Put the project on Vercel

1. Open [vercel.com](https://vercel.com) and sign in.
2. Import the `dream-realm` GitHub repository.
3. Leave Framework Preset as **Next.js**.
4. Do not deploy yet if you still need to add the settings below. You can also deploy first and add them later, then redeploy.

## 2. Add a database (Neon Postgres)

Accounts, saved dreams, journals, and Dream Images need a database.

1. In the Vercel project, open **Storage**.
2. Create a **Neon** Postgres database (or any Postgres database that gives you a connection URL).
3. Connect it to this project.
4. Confirm the project has an environment variable named `DATABASE_URL`.

If you use another Postgres host, paste its connection URL into **Settings → Environment Variables** as `DATABASE_URL`.

After the database is connected, load the local Scripture backup once:

```
npm run import:bible
```

That command needs `DATABASE_URL`. It does not need a Bible Graphe key. The tables are also created automatically the first time the site uses Postgres. If you prefer to apply them yourself, run `migrations/011_bible_lookup.sql`.

## 3. Add a sign-in secret

1. Open **Settings → Environment Variables**.
2. Add `NEXTAUTH_SECRET`.
3. Use a long random string. You can make one with a password generator (at least 32 characters).
4. Add `NEXTAUTH_URL` and set it to your live site address, for example `https://dream-realm-homepage-1.vercel.app`.

Password reset emails and one-time mapping emails need a Resend account. Create an API key, verify the domain `dream-realm.com` in Resend, then add `RESEND_API_KEY` in Vercel. `EMAIL_FROM` is optional and defaults to `Dream Realm <no-reply@dream-realm.com>`. Until the key is set, the Forgot password page says reset is not available yet, and the one-time result page says email isn’t set up yet.

## 4. Add Stripe payments

Your Stripe products already exist in **test mode**. The site reads the price IDs from environment variables. They are not secret.

1. Sign in to [Stripe](https://dashboard.stripe.com) and stay in **Test mode**.
2. Open **Developers → API keys**.
3. Copy the **Secret key** and add it in Vercel as `STRIPE_SECRET_KEY`.
4. Copy the **Publishable key** and add it in Vercel as `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
5. In Vercel, add these three price IDs:

```
STRIPE_PRICE_SEEKER=price_1Urn8CFVaoh6eFWuDVodycJN
STRIPE_PRICE_DISCIPLE=price_1Urn8FFVaoh6eFWuP6bFSShb
STRIPE_PRICE_ONETIME=price_1Urn8HFVaoh6eFWuEPoQqD0m
```

Those IDs are:
- Seeker $16/month = `price_1Urn8CFVaoh6eFWuDVodycJN`
- Disciple $29/month = `price_1Urn8FFVaoh6eFWuP6bFSShb`
- One-Time Disciple Report $20 = `price_1Urn8HFVaoh6eFWuEPoQqD0m`

Yearly billing is optional to configure. If you create yearly prices in Stripe, add them as:

```
STRIPE_PRICE_SEEKER_YEARLY=price_...
STRIPE_PRICE_DISCIPLE_YEARLY=price_...
```

Those yearly prices should be:
- Seeker $160/year (pay yearly, get 2 months free)
- Disciple $290/year (pay yearly, get 2 months free)

If those yearly variables are left blank, checkout still works. The site creates a yearly Checkout price of $160 or $290 on the same Stripe product as the matching monthly price. Payments stay available without the yearly variables.

6. In Stripe, open **Developers → Webhooks → Add endpoint**.
7. Set the endpoint URL to `https://YOUR-SITE.vercel.app/api/webhooks/stripe`.
8. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
9. Copy the webhook **Signing secret** and add it in Vercel as `STRIPE_WEBHOOK_SECRET`.
10. In Stripe, open **Settings → Billing → Customer portal** and turn the portal on so **Manage Subscription** works. The site creates its own portal configuration for plan switching. The dashboard portal still needs to be enabled.

Use the test keys and test price IDs first. When you are ready for real payments, switch Stripe to live mode, create matching live prices, and replace the keys and price IDs in Vercel.

## 5. Add the AI Gateway

Dream mappings and Disciple Dream Images use the Vercel AI Gateway. The default text model is `openai/gpt-5.4-nano`, routed only to OpenAI. If that mapping is blocked or returns no usable object, the site retries `spacexai/grok-4.7` on xAI, then `google/gemini-2.5-flash` on Vertex. The default image model is `bfl/flux-3.1-image`. The site does not read `OPENAI_API_KEY`. Adding an OpenAI key alone will not turn mappings on. FLUX 3.1 Image needs purchased AI Gateway Credits. Dream Images stay off until they are turned on: the constant `DREAM_IMAGES_ENABLED` in `lib/dream-images.ts` defaults to `false`, and the environment variable `DREAM_IMAGES_ENABLED` can override it. While they are off, the Create Dream Image button says Coming soon and `/api/dream-image` does not generate an image.

1. In the Vercel project, open **AI Gateway** (or the AI settings for the project).
2. Enable the gateway and add a payment card if Vercel asks for customer verification.
3. If Vercel gives you a key, add it as `AI_GATEWAY_API_KEY`. On Vercel, the gateway can also authenticate with the project's OIDC token when that is enabled.

Optional:
- `AI_MODEL` — text model, default `openai/gpt-5.4-nano`
- `AI_FALLBACK_MODEL` — fallback text model, default `spacexai/grok-4.7`
- `AI_LAST_RESORT_MODEL` — last-resort text model, default `google/gemini-2.5-flash`
- `AI_IMAGE_MODEL` — image model, default `bfl/flux-3.1-image`

Keep `AI_GATEWAY_API_KEY` server-only. Do not add a `NEXT_PUBLIC_` version.

Dream Images are off by default. The on/off switch lives in `lib/dream-images.ts` as `DREAM_IMAGES_ENABLED` (default `false`). After Gateway credits are added, set that constant to `true`, or set `DREAM_IMAGES_ENABLED=true` in Vercel, then redeploy.

Also set a spend budget in Vercel AI Gateway and leave auto top-up off. App limits reduce abuse, and the Gateway budget is the backstop if a key is misused.

## 5a. Voice dream capture

The microphone button on the dream form uses the browser’s built-in speech recognition for now (`SpeechRecognition` / `webkitSpeechRecognition`). Chrome, Edge, and Safari support it. Firefox does not, and the form still works by typing.

A paid speech-to-text provider (Deepgram, OpenAI, AssemblyAI, or similar) should be chosen before launch. The code is wrapped so that provider can be swapped in later with `VOICE_PROVIDER`. Until then leave it as `browser`. Do not add a paid speech key yet.

## 5b. Optional AI usage limits

The site already applies these defaults. Change a value in Vercel only if you want a different cap. After saving, redeploy.

| Name | Default | What it limits |
| --- | --- | --- |
| `LIMIT_DREAM_TEXT_MAX` | `4000` | Maximum dream length in characters |
| `LIMIT_REQUEST_BODY_BYTES` | `20000` | Maximum AI request body size |
| `LIMIT_INTERPRET_FREE_DAILY` | `3` | Free mappings per IP address per UTC day |
| `LIMIT_INTERPRET_SEEKER_MONTHLY` | `30` | Seeker mappings per member per UTC month |
| `LIMIT_INTERPRET_DISCIPLE_MONTHLY` | `60` | Disciple mappings per member per UTC month |
| `LIMIT_INTERPRET_ONETIME` | `1` | Readings included with one $20 purchase |
| `LIMIT_IMAGE_MONTHLY` | `10` | Dream Images per Disciple member per UTC month |
| `RATE_LIMIT_INTERPRET_PER_MINUTE` | `5` | Mapping requests per user or IP per minute |
| `RATE_LIMIT_IMAGE_PER_MINUTE` | `3` | Dream Image requests per member per minute |

## 5c. Marketing opt-in export

The site can store whether a member asked for occasional offers. It does not send those emails yet.

1. In Vercel, add `OWNER_EMAILS`.
2. Set `OWNER_EMAILS` to the owner account email(s) in Vercel (kept private; never commit it). Example: `owner@example.com`.
3. If more than one owner should download the list, separate the emails with commas.

The owner can then open `/owner/marketing-export` while signed in and download a CSV of opted-in accounts. Anyone else is denied.

The database columns are added automatically the first time the site uses Postgres after this change. If you prefer to apply them yourself, run `migrations/002_marketing_opt_in.sql`. Existing accounts stay opted out until they choose otherwise.

## 6. Redeploy

After the variables are saved, open **Deployments** and redeploy the latest version.

## Environment variables

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection URL for accounts and saved history |
| `NEXTAUTH_SECRET` | Secret used to keep people signed in |
| `NEXTAUTH_URL` | Public site address, including `https://` |
| `RESEND_API_KEY` | Resend API key for password-reset email and one-time mapping email |
| `EMAIL_FROM` | Optional. From address for password-reset and one-time mapping email. Default `Dream Realm <no-reply@dream-realm.com>` |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_PRICE_SEEKER` | Seeker monthly price ID. Test default: `price_1Urn8CFVaoh6eFWuDVodycJN` |
| `STRIPE_PRICE_DISCIPLE` | Disciple monthly price ID. Test default: `price_1Urn8FFVaoh6eFWuP6bFSShb` |
| `STRIPE_PRICE_ONETIME` | One-time report price ID. Test default: `price_1Urn8HFVaoh6eFWuEPoQqD0m` |
| `STRIPE_PRICE_SEEKER_YEARLY` | Optional. Seeker yearly price ID for $160/year. If blank, checkout uses $160/year on the Seeker product |
| `STRIPE_PRICE_DISCIPLE_YEARLY` | Optional. Disciple yearly price ID for $290/year. If blank, checkout uses $290/year on the Disciple product |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key, if your project needs one |
| `AI_MODEL` | Optional text model name |
| `AI_IMAGE_MODEL` | Optional image model name |
| `DREAM_IMAGES_ENABLED` | Optional. Overrides the `DREAM_IMAGES_ENABLED` constant in `lib/dream-images.ts`. Default off. Set `true` to turn Dream Images on |
| `VOICE_PROVIDER` | Optional. Default `browser`. Built-in browser speech recognition until a paid provider is chosen |
| `NEXT_PUBLIC_VOICE_PROVIDER` | Optional client copy of `VOICE_PROVIDER`. Default `browser` |
| `LIMIT_DREAM_TEXT_MAX` | Optional. Default `4000` |
| `LIMIT_REQUEST_BODY_BYTES` | Optional. Default `20000` |
| `LIMIT_INTERPRET_FREE_DAILY` | Optional. Default `3` free mappings per IP per UTC day |
| `LIMIT_INTERPRET_SEEKER_MONTHLY` | Optional. Default `30` Seeker mappings per member per UTC month |
| `LIMIT_INTERPRET_DISCIPLE_MONTHLY` | Optional. Default `60` Disciple mappings per member per UTC month |
| `LIMIT_INTERPRET_ONETIME` | Optional. Default `1` mapping per one-time purchase |
| `LIMIT_IMAGE_MONTHLY` | Optional. Default `10` Dream Images per Disciple per UTC month |
| `RATE_LIMIT_INTERPRET_PER_MINUTE` | Optional. Default `5` |
| `RATE_LIMIT_IMAGE_PER_MINUTE` | Optional. Default `3` |
| `OWNER_EMAILS` | Comma-separated owner emails allowed to download the marketing opt-in CSV. Set this in Vercel and keep it private; never commit it. Example: `owner@example.com`. |

`OPENAI_API_KEY` is not used.

## What each paid plan does

- **Free**: no account. The mapping is not saved.
- **Seeker ($16/month or $160/year)**: account, saved dreams, journal, Strong’s numbers. Yearly billing gives 2 months free.
- **Disciple ($29/month or $290/year)**: everything in Seeker, plus full original-language notes, recurring journal patterns, and printable mappings. Yearly billing gives 2 months free.
- **Dream Images (coming soon)**: Seeker and Disciple members can buy image credit packs: 5 for $4, 12 for $8, 30 for $15.
- **One-time ($20)**: one Disciple-level report. It is not saved. The buyer can email it or download the PDF.

## If something is missing

- No `NEXTAUTH_SECRET`: sign-in pages say sign-in is not set up yet.
- No `RESEND_API_KEY`: Forgot password says reset is not available yet. The one-time result page says email isn’t set up yet.
- No Stripe secret or price IDs: paid buttons say payments are not set up yet.
- No `DATABASE_URL`: the site still opens, but accounts are only kept in temporary memory and will disappear.
- AI Gateway not verified, or no Gateway key/OIDC: mapping pages say the mapping tool is not configured yet.
