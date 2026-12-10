# ⚠️ SETUP REQUIRED - Configure Supabase Credentials

The app won't start until you add your Supabase credentials. This takes **5 minutes**.

## Step 1: Create Supabase Account & Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up / Log in
3. Click "New Project"
4. Enter project name (e.g., "neednow-dev")
5. Set a database password
6. Choose region closest to you
7. Click "Create new project"
8. **Wait 2-3 minutes** for it to initialize

## Step 2: Get Your Credentials

1. In your Supabase project, go to **Settings** → **API**
2. Copy the following:
   - **Project URL**: Looks like `https://xxxxxxxxxxxxx.supabase.co`
   - **Anon Public Key**: Long string starting with `eyJhbGc...`

⚠️ **IMPORTANT**: Use the **"anon public"** key, NOT the "service_role" key

## Step 3: Update .env.local

Open `.env.local` in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Replace the values with what you copied from Step 2.

## Step 4: Create Database Tables

1. In Supabase, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy and paste this entire SQL block:

```sql
-- resource_offers table
CREATE TABLE public.resource_offers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  quantity integer NOT NULL,
  location_name text NOT NULL,
  latitude decimal(10,8),
  longitude decimal(11,8),
  contact_phone text,
  status text DEFAULT 'available' CHECK (status IN ('available', 'partially_fulfilled', 'fulfilled')),
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

-- help_requests table
CREATE TABLE public.help_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  offer_id uuid NOT NULL REFERENCES public.resource_offers(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text,
  quantity_requested integer NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')),
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.resource_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies for resource_offers
CREATE POLICY "Anyone can view resource offers"
  ON public.resource_offers FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert their own offers"
  ON public.resource_offers FOR INSERT
  WITH CHECK (auth.uid() = provider_id);

CREATE POLICY "Users can update their own offers"
  ON public.resource_offers FOR UPDATE
  USING (auth.uid() = provider_id)
  WITH CHECK (auth.uid() = provider_id);

CREATE POLICY "Users can delete their own offers"
  ON public.resource_offers FOR DELETE
  USING (auth.uid() = provider_id);

-- RLS Policies for help_requests
CREATE POLICY "Users can view help requests involving them"
  ON public.help_requests FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = provider_id);

CREATE POLICY "Authenticated users can insert help requests"
  ON public.help_requests FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Providers can update request status"
  ON public.help_requests FOR UPDATE
  USING (auth.uid() = provider_id)
  WITH CHECK (auth.uid() = provider_id);

-- Create indexes for performance
CREATE INDEX idx_resource_offers_provider_id ON public.resource_offers(provider_id);
CREATE INDEX idx_resource_offers_category ON public.resource_offers(category);
CREATE INDEX idx_resource_offers_status ON public.resource_offers(status);
CREATE INDEX idx_help_requests_provider_id ON public.help_requests(provider_id);
CREATE INDEX idx_help_requests_requester_id ON public.help_requests(requester_id);
CREATE INDEX idx_help_requests_offer_id ON public.help_requests(offer_id);
```

4. Click **"Run"** (plays button in top right)
5. Check for success message (no red errors)

## Step 5: Enable Realtime

1. In Supabase, go to **Database** → **Replication** (left sidebar)
2. Find `help_requests` in the list
3. Toggle the **switch to ON** (blue)
4. Done! Real-time updates now work

## Step 6: Start the App

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000)

If you still see the error:
- Check `.env.local` file is saved
- Verify no spaces before/after values
- Stop dev server and restart it
- Check Supabase credentials are correct

## Ready to Test?

Once you're running, test the complete workflow:

1. **Sign up** at `/signup` with `provider@example.com` / `password123`
2. **Publish a resource** with title "Test Water" / quantity 10
3. **Sign up again** in incognito with `requester@example.com` / `password123`
4. **Request the resource** on the homepage
5. **Go to dashboard** as provider and see the request appear **live** (Realtime!)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid supabaseUrl" | Check `.env.local` has real Supabase URL (not placeholder) |
| "No resources on homepage" | Check tables were created successfully in SQL Editor |
| "Sign up doesn't work" | Check Supabase Auth is enabled (usually automatic) |
| "Real-time not working" | Check help_requests Replication is toggled ON |
| "Can't connect to Supabase" | Verify URL is HTTPS and anon key is correct |

## Next Steps After Setup

1. Test the MVP locally
2. Push code to GitHub
3. Deploy to Vercel (auto-deploys on git push)
4. Add same environment variables to Vercel project settings

---

**Setup Time**: ~5 minutes
**After Setup**: App is fully functional and ready to demo
