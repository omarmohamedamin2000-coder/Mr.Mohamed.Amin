# Mr. Mohamed Amin — Tutoring Website

A static, responsive site (no build step required) with:
- Public marketing site — hero, grade levels, schedule, locations, booking form
- Supabase-backed booking form (writes to a `bookings` table)
- Student login (Supabase Auth, email + password)
- A protected student dashboard showing **only that student's own** attendance, test scores, and lesson videos, enforced by Supabase Row Level Security (RLS) — not just hidden in the UI.

## File structure

```
site/
├── index.html          Landing page (hero, grades, schedule, locations, booking form)
├── login.html           Student login
├── dashboard.html       Protected student dashboard
├── css/styles.css       Shared design system
├── js/
│   ├── supabaseClient.js   Supabase client (put your project URL + anon key here)
│   ├── main.js              Landing page logic + booking form submit
│   ├── auth.js               Login logic
│   └── dashboard.js          Dashboard data fetching (auth-guarded)
└── supabase/schema.sql  Run this once in the Supabase SQL editor
```

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Once it's ready, go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key

## 2. Connect the site to your project

Open `js/supabaseClient.js` and paste your values:

```js
export const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
export const SUPABASE_ANON_KEY = "YOUR-PUBLIC-ANON-KEY";
```

> The anon key is meant to be public/client-side — it only grants what your RLS policies allow. Never put your **service_role** key in frontend code.

## 3. Create the database tables

In the Supabase Dashboard, open **SQL Editor → New query**, paste the entire contents of `supabase/schema.sql`, and run it. This creates:

| Table | Purpose | Who can read it from the browser |
|---|---|---|
| `bookings` | Public booking-form submissions | Nobody (admin-only, via dashboard) |
| `students` | One row per registered student, linked to their login | Only that student, their own row |
| `attendance` | Attendance records | Only that student, their own rows |
| `test_scores` | Test/quiz scores | Only that student, their own rows |
| `lesson_videos` | Recorded lesson links, per grade | Any logged-in student |

All of this is enforced by **Row Level Security**, so even if someone reads the frontend code, they can't fetch another student's data through the API.

## 4. Turn on email/password auth

Supabase Auth has email/password enabled by default. In **Authentication → Providers**, confirm "Email" is on. You can turn off "Confirm email" for now if you want to activate accounts instantly (Authentication → Settings).

## 5. Register a student (manual, by you/admin)

Students don't self-sign-up from the site — you create their account so their profile and login are ready together:

1. **Authentication → Users → Add user** — enter their email + a temporary password.
2. Copy the new user's **UID**.
3. **Table Editor → students → Insert row**:
   - `id` = the UID you copied
   - `full_name`, `phone`, `parent_phone`, `grade_level` (one of `prep1`, `prep2`, `prep3`, `sec1`, `sec2`, `sec3`)
4. Send the student their email + temporary password to log in at `login.html`.

## 6. Add attendance, test scores, and videos

All from **Table Editor**:

- **attendance**: `student_id` (their UID), `session_date`, `status` (`present`/`absent`/`late`), optional `notes`.
- **test_scores**: `student_id`, `test_name`, `score`, `max_score`, `test_date`.
- **lesson_videos**: `title`, `description`, `video_url` (a YouTube link — the dashboard auto-converts it to an embed), `grade_level` (a specific grade, or `all` to show it to every student).

## 7. Run it locally / deploy

This is a static site — no build step. To preview locally:

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

To deploy, drag the `site/` folder into **Netlify Drop**, or push it to a GitHub repo and connect it to **Netlify**, **Vercel**, or **GitHub Pages** — all work with zero configuration since it's plain HTML/CSS/JS.

## Customizing

- **Colors/fonts**: all design tokens live at the top of `css/styles.css` under `:root`.
- **Schedule**: edit the `SCHEDULE` array in `js/main.js`.
- **Locations/contact info**: edit directly in `index.html`.
- **WhatsApp number**: replace `201000000000` in `index.html` (two places) with your real number in international format, no `+` or spaces.

## What's intentionally left out (admin panel)

There's no separate admin web app for managing bookings/students/scores — that's managed through the Supabase Table Editor, which is already a full spreadsheet-like UI. If you later want a custom admin panel (e.g. to mark attendance without opening Supabase), that would be a new authenticated page restricted to a specific admin account — happy to build that next if useful.
