# CarbonX Deployment Checklist

Use this exact checklist for this repo: `carbonx-platform`

## 0. Before you start
- Push the repo to GitHub
- Make sure your branch contains the latest files:
  - `prisma.config.ts`
  - `render.yaml`
  - `vercel.json`
  - `DEPLOY_VERCEL_RENDER_NEON.md`
- Keep this local demo login for testing later:
  - `demo@carbonx.app`
  - `demo1234`

## 1. Create Neon database
- Create a Neon project
- Create a database for CarbonX
- Copy the Neon connection string
- Save it as `DATABASE_URL`

## 2. Deploy backend on Render
- Create a new **Web Service** from this GitHub repo
- Name it something like `carbonx-api`
- Set:
  - **Build Command**
    - `npm install && npx prisma generate && npx prisma db push && node prisma/seed.js`
  - **Start Command**
    - `npm run server`

### Render environment variables
- `DATABASE_URL` = your Neon connection string
- `PORT` = `8787`
- `JWT_SECRET` = strong random secret
- `REFRESH_TOKEN_SECRET` = another strong random secret
- `APP_URL` = temporary placeholder first, update after Vercel deploy
- `SMTP_HOST` = your real SMTP host
- `SMTP_PORT` = your real SMTP port
- `SMTP_USER` = your real SMTP user
- `SMTP_PASS` = your real SMTP password
- `EMAIL_FROM` = verified sender address, e.g. `CarbonX <no-reply@yourdomain.com>`
- `PAYMENTS_PROVIDER` = `stripe`
- `STRIPE_SECRET_KEY` = real Stripe secret
- `STRIPE_WEBHOOK_SECRET` = real Stripe webhook secret
- `REGISTRY_API_URL` = real registry API URL
- `REGISTRY_API_KEY` = real registry API key
- `IOT_API_URL` = real IoT API URL
- `IOT_API_KEY` = real IoT API key

### After backend deploy
- Open `https://YOUR-RENDER-URL/api/health`
- Confirm you get JSON with `ok: true`
- Save your backend URL

## 3. Deploy frontend on Vercel
- Create a new Vercel project from the same GitHub repo
- Framework preset: `Vite`
- Root directory: project root

### Vercel environment variables
- `VITE_API_BASE_URL` = your Render backend URL
  - example: `https://carbonx-api.onrender.com`
- `VITE_WS_BASE_URL` = websocket version of the same backend
  - example: `wss://carbonx-api.onrender.com`

### After frontend deploy
- Open your Vercel URL
- Confirm landing page loads
- Save your frontend URL

## 4. Update backend APP_URL on Render
- Go back to Render
- Set:
  - `APP_URL` = your Vercel frontend URL
- Redeploy backend

## 5. Smoke test after both deploys
- Open frontend `/signin`
- Sign in with:
  - `demo@carbonx.app`
  - `demo1234`
- Visit these pages:
  - `/dashboard`
  - `/marketplace`
  - `/portfolio`
  - `/trade`
  - `/analytics`
  - `/support`
  - `/admin`
  - `/status`

## 6. Auth and email test
- Go to `/forgot-password`
- Submit a real email
- Confirm reset email arrives
- Open the reset link
- Change password
- Sign in again

## 7. Realtime test
- Open `/trade` and `/status`
- Wait 10–20 seconds
- Confirm live market values update
- Confirm `/status` shows API healthy and websocket connected

## 8. Admin test
- Open `/admin`
- Invite a member
- Change member role
- Remove a member
- Confirm audit log updates

## 9. Payments/integrations test
- Trigger payment intent flow if configured
- Test registry endpoint via project-linked features
- Test IoT endpoint via project-linked features
- If credentials are placeholders, these will degrade gracefully but not be truly live

## 10. Final go-live checks
- Replace all placeholder env values
- Verify sender domain with your SMTP provider
- Verify Stripe webhook configuration
- Confirm Neon DB backups / retention settings
- Set a custom domain on Vercel if needed
- Set CORS / APP_URL consistently if your domain changes

## Fastest known-good deployment shape
- Frontend: Vercel
- Backend: Render
- Database: Neon
- Email: Resend SMTP with verified domain
- Payments: Stripe

## Files used by this deployment
- `package.json`
- `prisma.config.ts`
- `prisma/schema.prisma`
- `render.yaml`
- `vercel.json`
- `server/index.js`
- `src/lib/api.js`
- `src/context/AuthContext.jsx`
