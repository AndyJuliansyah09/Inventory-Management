# Deployment Guide — InvenTrack

## Supabase Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a region close to your users
3. Note your Project URL and anon key from **Settings → API**

### 2. Run Migrations
In Supabase SQL Editor, run in order:
1. `supabase/migrations/00001_initial_schema.sql`
2. `supabase/migrations/00002_fix_trigger_and_policies.sql`

### 3. Create Demo Users
Go to **Authentication → Users → Add user**:
```
demo.owner@inventrack.app | demo1234
demo.staff@inventrack.app | demo1234
```

Then in SQL Editor, manually set their roles:
```sql
UPDATE profiles SET role = 'owner' WHERE email = 'demo.owner@inventrack.app';
UPDATE profiles SET role = 'staff' WHERE email = 'demo.staff@inventrack.app';
```

### 4. Seed Sample Data
Run `supabase/seed.sql` in SQL Editor to add sample products, suppliers, and categories.

---

## Vercel Deployment

### 1. Connect Repository
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Select **Next.js** as the framework preset

### 2. Set Environment Variables
In Vercel Project → Settings → Environment Variables:
```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key-here
```

### 3. Deploy
Click **Deploy**. The build takes ~2 minutes.

### 4. Update Supabase Redirect URLs
In Supabase → Authentication → URL Configuration:
- **Site URL**: `https://your-project.vercel.app`
- **Redirect URLs**: `https://your-project.vercel.app/**`

---

## Production Checklist

- [ ] Migrations applied
- [ ] Demo users created and roles set
- [ ] Seed data loaded
- [ ] Environment variables configured in Vercel
- [ ] Supabase redirect URLs updated
- [ ] Build passes `npm run build` with 0 errors
- [ ] Landing page accessible without login
- [ ] Demo login buttons work
- [ ] Currency shows Rp (IDR) format
- [ ] Dark mode toggle works
- [ ] Language switcher works (ID/EN)
