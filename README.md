# MessKhata

An app for mess and tiffin owners in the UAE. It replaces the paper notebook: who eats what, who has paused, what to cook tomorrow, and who still has to pay this month.

- **Home**: tomorrow's meal count, this month's collection, unpaid customers and plans ending soon.
- **Customers**: add, edit, pause meals, renew or stop a plan.
- **Tomorrow**: meals to cook by breakfast, lunch and dinner, and a delivery list grouped by area (shareable on WhatsApp).
- **Payments**: mark paid (full or part), send WhatsApp reminders.
- **Settings**: mess details, pause cut-off time, reminder message.

Dark mode is the default. A sun/moon button switches to light mode, and the choice is remembered on that device.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui on Base UI · Motion · Supabase (Postgres, Auth, Row Level Security) · Zod + React Hook Form · date-fns (Asia/Dubai). It installs on a phone as a PWA.

## Run it locally

You need Node.js 20.9 or newer and a Supabase project.

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

`.env.local`:

| Variable | Where to find it | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API keys | No (safe in the browser) |
| `NEXT_PUBLIC_DEMO_MODE`, `DEMO_OWNER_EMAIL`, `DEMO_OWNER_PASSWORD` | Optional "Try the demo" button. It only shows when all three are set. | Password: yes |

The service-role key is never used by the app. Never put it in a `NEXT_PUBLIC_` variable.

## Database

1. In the Supabase SQL editor, run `supabase/migrations/20261213000000_init.sql`. It creates the tables, and every table has Row Level Security so an owner can only ever see their own rows.
2. Sign up in the app. That creates your owner account.
3. Optional demo data: in the SQL editor, run this line first (with your email), then paste and run `supabase/seed/demo_data.sql`:

   ```sql
   set seed.demo_email = 'you@example.com';
   ```

   This replaces that owner's customers with 14 sample customers in Abu Dhabi, plus their payments and pauses. All dates are relative to today, and every phone number is fake (`+971 50 000 00xx`).

`supabase/tests/rls_isolation.sql` checks that one owner cannot read or change another owner's data.

## Checks

```bash
npx tsc --noEmit   # types
npm run lint       # lint
npm test           # unit tests
npm run build      # production build
```

## Folders

- `src/app`: pages and server actions
- `src/components`: screens and UI pieces
- `src/lib`: dates, meals, money, WhatsApp, data loading and validation
- `supabase`: database migration, seed and RLS tests
- `design-system`: design notes and the clickable prototype (not part of the app)
