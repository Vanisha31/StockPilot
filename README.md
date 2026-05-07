# Smart Student Marketplace

CampusCart is a full-stack e-commerce project for students to buy and sell books, gadgets, notes, and hostel essentials. It is built as a portfolio-ready app with budget filters, nearby deals, seller listings, order tracking, JWT-ready auth, and admin moderation signals.

## Stack

- Next.js + React
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT auth utilities
- Razorpay-ready payment method flow

## Features

- Student signup/login foundation with JWT auth utilities
- Browse listings with search, category filters, budget slider, and nearby-only mode
- Seller-side listing creation with image URL, condition, pickup location, price, and quantity
- Cart/order creation that reduces available listing quantity inside a Prisma transaction
- Dashboard with marketplace GMV, order health, trending deals, budget matches, and flagged listing checks
- Admin-style seller and student management screens
- PostgreSQL schema with relational users, sellers, buyers, categories, listings, orders, order items, payments, and stock/order movements

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and update `DATABASE_URL`.

3. Create the PostgreSQL database:

   ```sql
   CREATE DATABASE smart_student_marketplace;
   ```

4. Run migrations and seed data:

   ```bash
   npm run prisma:migrate
   npm run db:seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

Seed admin login:

- Email: `admin@studentmart.test`
- Password: `admin123`

## Live Deployment

This project needs a Node.js host and PostgreSQL database, so it will not run as a full app on GitHub Pages.

Use **Vercel + hosted PostgreSQL** for a live public demo. See [DEPLOYMENT.md](./DEPLOYMENT.md).
