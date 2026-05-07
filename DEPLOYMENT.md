# Live Deployment Guide

GitHub Pages cannot host this app because it uses Next.js API routes and PostgreSQL. Use Vercel for the app and a hosted PostgreSQL database for live data.

## Recommended Live Setup

- Code hosting: GitHub
- App hosting: Vercel
- Database: Neon, Supabase, Railway, or any hosted PostgreSQL provider

## Steps

1. Create a hosted PostgreSQL database.

2. Copy the PostgreSQL connection string.

3. Go to Vercel and import this GitHub repository:

   ```text
   Vanisha31/StockPilot
   ```

4. Add these environment variables in Vercel:

   ```env
   DATABASE_URL="your-hosted-postgres-connection-string"
   JWT_SECRET="use-a-long-random-secret"
   ```

5. Deploy the project.

6. Run the database migration against the hosted database from your local terminal:

   ```bash
   npm run prisma:deploy
   ```

7. Add demo data to the hosted database:

   ```bash
   npm run db:seed
   ```

8. Open the Vercel live URL.

## Demo Login

After seeding:

```text
Email: admin@example.com
Password: admin123
```

If the seed data has been customized, check `prisma/seed.ts` for the current demo login.
