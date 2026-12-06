# MealMart

Original, responsive food discovery and delivery experience built with Next.js, React, TypeScript, Tailwind CSS, Prisma and SQLite. The app includes restaurant discovery and menus, persistent carts and mock orders, account order tracking, and the AI Recipe Assistant.

## Run locally

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000. The recipe assistant is available from the homepage navigation or at `/recipes`.

## Database and authentication setup

The app uses SQLite through Prisma for the catalog, accounts, addresses, carts, orders, and saved recipes. Better Auth handles email/password authentication and database-backed sessions. Local database state is stored in `prisma/mealmart.db` and is ignored by Git.

Copy `.env.example` to `.env` and set a private, long random `BETTER_AUTH_SECRET` before starting the app. Keep `DATABASE_URL` as `file:./mealmart.db` for the default local database and set `BETTER_AUTH_URL` to the app's origin. The included seed command is safe to run again and syncs the existing sample restaurant and menu catalog.

```powershell
Copy-Item .env.example .env
```

Edit `.env` before running the commands above. For schema changes, update `prisma/schema.prisma`, then run `npm run db:migrate` to create and apply a development migration. `npm run db:studio` opens Prisma Studio for local inspection.

Create an account at `/register`; sign in at `/signin`. Authenticated users can manage profile details and delivery addresses at `/account`, review and reorder from `/account/orders`, and manage saved recipes at `/account/recipes`. Both guest and account checkout save order snapshots to the database. Guest order tracking uses the unguessable order ID; account order pages and APIs are scoped to the signed-in user.

Order tracking is a local demo simulation: statuses advance from placed to delivered over about two minutes while the tracking page is open. A live restaurant or courier status feed is not connected. Payment choices are mock only and do not collect card or bank details.

## Recipe Assistant and AI setup

The assistant works in demo mode without an API key. To enable live AI recipes, set these values in `.env`:

```env
OPENAI_API_KEY=your_server_side_api_key
OPENAI_MODEL=gpt-6.2-sol
```

Restart the dev server after changing environment variables. The API key is read only by `app/api/recipes/route.ts`; do not use a `NEXT_PUBLIC_` prefix or commit `.env`. Change `OPENAI_MODEL` to another model enabled for your account if needed.

Catalog matches are drawn only from existing restaurant menu data, and a match enters the cart only after the user chooses Add.

## Quality checks

```bash
npm run lint
npm run build
```
