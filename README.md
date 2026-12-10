# THE WALL.

> “Say anything. Leave something behind.”

A digital noticeboard for college batchmates where anyone can leave a sticky note—anonymously or with a display name—without signing up or logging in.

---

## Features

- **Organic Sticky-Note Wall**: Responsive masonry layout with 5 pastel colours (yellow, pink, blue, green, lavender), subtle paper texture, slight deterministic rotation (-3° to +3°), and hover lift animations.
- **Zero-Login Posting**: Visitors can post immediately without creating an account.
- **Genuine Anonymity**: When **Anonymous** is chosen, `author_name` is stored as `NULL` and `is_anonymous` as `true`. No account IDs, user IDs, device fingerprints, or IP addresses are stored alongside notes. *(Note: hosting/network infrastructure may still process standard transient request metadata at the edge.)*
- **Real-Time Updates**: Powered by Supabase Realtime (`postgres_changes`) so newly approved notes animate onto the wall without refreshing.
- **Moderation & Safety**:
  - Public visitors can only read `approved` notes via Row Level Security (RLS).
  - All submissions pass through validated Supabase Edge Functions (`submit-note`, `report-note`, `moderate-note`) with rate limiting, duplicate-submission prevention, honeypot + human check, and server-side validation.
  - `/wallkeeper` moderation queue protected by Supabase Auth JWT + server-side admin verification.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Realtime, Edge Functions, Auth)
- **Deployment**: Vercel or Netlify (`vercel.json` and `netlify.toml` included)

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security note:** Never place `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` or any `VITE_` variable.

### 3. Run the database migration

Apply `supabase/migrations/20261209000000_init_the_wall.sql` using the Supabase CLI or the SQL Editor in your Supabase Dashboard:

```bash
supabase db push
```

### 4. Deploy Supabase Edge Functions & set secrets

```bash
supabase functions deploy submit-note --no-verify-jwt
supabase functions deploy report-note --no-verify-jwt
supabase functions deploy moderate-note --no-verify-jwt
```

> `submit-note` and `report-note` are public endpoints (visitors do not log in). `moderate-note` verifies the admin's Supabase Auth JWT directly inside the function.

Set the required Edge Function secrets:

```bash
supabase secrets set \
  ADMIN_EMAILS="your-admin-email@example.com" \
  RATE_LIMIT_SALT="replace-with-a-random-32-char-secret" \
  AUTO_APPROVE_NOTES="false"
```

- Set `AUTO_APPROVE_NOTES="true"` if you want new notes to appear on the wall immediately without pre-moderation.
- Leave `AUTO_APPROVE_NOTES="false"` (default) to review new notes in `/wallkeeper` before they appear publicly.

To switch approval modes anytime later:

```bash
# Instant posting (no pre-approval)
npx supabase secrets set AUTO_APPROVE_NOTES="true"

# Require approval in /wallkeeper
npx supabase secrets set AUTO_APPROVE_NOTES="false"
```

### 5. Create an Admin User

In your Supabase Dashboard → **Authentication → Users → Add user**, create an account with the email you listed in `ADMIN_EMAILS`. Then visit `/wallkeeper` in the app to sign in and moderate notes.

### 6. Start the development server

```bash
npm run dev
```

---

## Deploying to Vercel or Netlify

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** or **Netlify**.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the platform's Environment Variables settings.
4. Deploy (`npm run build` outputs to `dist`). Both `vercel.json` and `netlify.toml` already configure SPA rewrites so `/admin` works on direct navigation.
