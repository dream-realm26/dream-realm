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

## 3. Add a sign-in secret

1. Open **Settings → Environment Variables**.
2. Add `NEXTAUTH_SECRET`.
3. Use a long random string. You can make one with a password generator (at least 32 characters).
4. Add `NEXTAUTH_URL` and set it to your live site address, for example `https://dream-realm-homepage-1.vercel.app`.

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

6. In Stripe, open **Developers → Webhooks → Add endpoint**.
7. Set the endpoint URL to `https://YOUR-SITE.vercel.app/api/webhooks/stripe`.
8. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
9. Copy the webhook **Signing secret** and add it in Vercel as `STRIPE_WEBHOOK_SECRET`.
10. In Stripe, open **Settings → Billing → Customer portal** and turn the portal on so **Manage Subscription** works.

Use the test keys and test price IDs first. When you are ready for real payments, switch Stripe to live mode, create matching live prices, and replace the keys and price IDs in Vercel.

## 5. Add the AI Gateway

Dream readings and Disciple Dream Images use the Vercel AI Gateway. The default text model is `openai/gpt-5-mini`. The site does not read `OPENAI_API_KEY`. Adding an OpenAI key alone will not turn interpretations on.

1. In the Vercel project, open **AI Gateway** (or the AI settings for the project).
2. Enable the gateway and add a payment card if Vercel asks for customer verification.
3. If Vercel gives you a key, add it as `AI_GATEWAY_API_KEY`. On Vercel, the gateway can also authenticate with the project's OIDC token when that is enabled.

Optional:
- `AI_MODEL` — text model, default `openai/gpt-5-mini`
- `AI_IMAGE_MODEL` — image model, default `openai/gpt-image-1`

## 6. Redeploy

After the variables are saved, open **Deployments** and redeploy the latest version.

## Environment variables

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection URL for accounts and saved history |
| `NEXTAUTH_SECRET` | Secret used to keep people signed in |
| `NEXTAUTH_URL` | Public site address, including `https://` |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_PRICE_SEEKER` | Seeker monthly price ID. Test default: `price_1Urn8CFVaoh6eFWuDVodycJN` |
| `STRIPE_PRICE_DISCIPLE` | Disciple monthly price ID. Test default: `price_1Urn8FFVaoh6eFWuP6bFSShb` |
| `STRIPE_PRICE_ONETIME` | One-time report price ID. Test default: `price_1Urn8HFVaoh6eFWuEPoQqD0m` |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key, if your project needs one |
| `AI_MODEL` | Optional text model name |
| `AI_IMAGE_MODEL` | Optional image model name |

`OPENAI_API_KEY` is not used.

## What each paid plan does

- **Free**: no account. The reading is not saved.
- **Seeker ($16/month)**: account, saved dreams, journal, Strong’s numbers.
- **Disciple ($29/month)**: everything in Seeker, plus full original-language notes, recurring journal patterns, and 10 Dream Images per month.
- **One-time ($20)**: one Disciple-level report. It is not saved. The buyer should copy it.

## If something is missing

- No `NEXTAUTH_SECRET`: sign-in pages say sign-in is not set up yet.
- No Stripe secret or price IDs: paid buttons say payments are not set up yet.
- No `DATABASE_URL`: the site still opens, but accounts are only kept in temporary memory and will disappear.
- AI Gateway not verified, or no Gateway key/OIDC: interpretation pages say the interpreter is not configured yet.
