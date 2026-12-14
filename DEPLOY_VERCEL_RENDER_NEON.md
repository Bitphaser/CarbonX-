# Deploy CarbonX with Vercel + Render + Neon

This is the recommended production setup:
- Frontend: Vercel
- Backend API: Render
- Database: Neon Postgres

## 1. Create Neon Postgres

1. Create a Neon account
2. Create a new project/database
3. Copy the connection string
4. Set it aside as `DATABASE_URL`

## 2. Deploy backend to Render

1. Push this repo to GitHub
2. Create a new **Web Service** on Render
3. Connect the GitHub repo
4. Use these settings:
   - Build Command:
     - `npm install && npx prisma generate && npx prisma db push && node prisma/seed.js`
   - Start Command:
     - `npm run server`
5. Add environment variables in Render:
   - `DATABASE_URL` = your Neon connection string
   - `PORT` = `8787`
   - `JWT_SECRET` = strong random string
   - `REFRESH_TOKEN_SECRET` = strong random string
   - `APP_URL` = your future Vercel URL, e.g. `https://carbonx.vercel.app`
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `EMAIL_FROM`
   - `PAYMENTS_PROVIDER`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `REGISTRY_API_URL`
   - `REGISTRY_API_KEY`
   - `IOT_API_URL`
   - `IOT_API_KEY`
6. Deploy the service
7. Copy the Render backend URL, e.g. `https://carbonx-api.onrender.com`

## 3. Deploy frontend to Vercel

1. Create a new Vercel project from the same GitHub repo
2. Framework preset: `Vite`
3. Add Vercel environment variables:
   - `VITE_API_BASE_URL` = your Render backend URL
     - example: `https://carbonx-api.onrender.com`
   - `VITE_WS_BASE_URL` = your Render websocket origin
     - example: `wss://carbonx-api.onrender.com`
4. Deploy
5. Copy the Vercel frontend URL, e.g. `https://carbonx.vercel.app`

## 4. Update backend APP_URL

1. Go back to Render
2. Set:
   - `APP_URL` = your Vercel frontend URL
3. Redeploy Render

## 5. Configure SMTP for real emails

For real forgot-password and verification emails, set valid SMTP credentials.
Example with Resend SMTP:
- `SMTP_HOST=smtp.resend.com`
- `SMTP_PORT=587`
- `SMTP_USER=resend`
- `SMTP_PASS=<real password>`
- `EMAIL_FROM=CarbonX <no-reply@yourdomain.com>`

Your sender domain must be verified in your provider.

## 6. Configure Stripe for real payments

Set:
- `PAYMENTS_PROVIDER=stripe`
- `STRIPE_SECRET_KEY=<real key>`
- `STRIPE_WEBHOOK_SECRET=<real webhook secret>`

## 7. Post-deploy checklist

- Visit `/signin`
- Login with seeded demo user or create a new user
- Trigger forgot-password and confirm email delivery
- Visit `/status` and confirm API/websocket connectivity
- Visit `/admin` and test invite flow
- Visit `/trade`, `/portfolio`, `/analytics`

## 8. Seeded demo user

If seeding runs successfully:
- Email: `demo@carbonx.app`
- Password: `demo1234`

## Notes

- Vercel serves the frontend only
- Render serves the API and websocket endpoint
- Neon serves the managed Postgres database
- The app supports this split deployment via:
  - `VITE_API_BASE_URL`
  - `VITE_WS_BASE_URL`
