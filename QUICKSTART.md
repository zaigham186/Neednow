# NeedNow - Quick Start Guide

## Installation Status

The project has been set up with all source code. Dependencies are being installed via `npm install`.

**Wait for `npm install` to complete**, then follow these steps:

## 1. Set Up Supabase

### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up / Log in
3. Create a new project
4. Wait for it to initialize

### Create Database Tables

Run this SQL in the Supabase SQL Editor:

```sql
-- Create resource_offers table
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

-- Create help_requests table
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

-- Create indexes
CREATE INDEX idx_resource_offers_provider_id ON public.resource_offers(provider_id);
CREATE INDEX idx_resource_offers_category ON public.resource_offers(category);
CREATE INDEX idx_resource_offers_status ON public.resource_offers(status);
CREATE INDEX idx_help_requests_provider_id ON public.help_requests(provider_id);
CREATE INDEX idx_help_requests_requester_id ON public.help_requests(requester_id);
CREATE INDEX idx_help_requests_offer_id ON public.help_requests(offer_id);
```

## 2. Configure Environment Variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these:**
- Go to Supabase Project Settings → API
- Copy "Project URL" and "anon public" key

## 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Complete Workflow Demo

### Step 1: Provider A Signs Up
1. Go to `/signup`
2. Email: `provider@example.com` / Password: `password123`
3. Click "Sign Up"

### Step 2: Provider A Publishes a Resource
1. Click "Publish Resource" in navbar
2. Fill form:
   - Title: "Drinking water available"
   - Description: "Fresh drinking water, 20 liters"
   - Category: Water
   - Quantity: 20
   - Location: "Downtown Community Center"
3. Click "Publish Resource"

### Step 3: User B Signs Up
1. In a new incognito window (to avoid logout)
2. Go to `/signup`
3. Email: `requester@example.com` / Password: `password123`
4. Click "Sign Up"

### Step 4: User B Discovers the Resource
1. Homepage (`/`) shows available resources
2. Find "Drinking water available" card
3. Click to view details at `/resources/[id]`

### Step 5: User B Requests the Resource
1. On resource details page
2. Click "Request This Resource"
3. Enter quantity: 2
4. Optional message: "Need this for my family"
5. Click "Submit Request"

### Step 6: Provider A Sees Request (Real-time!)
1. Switch back to Provider A window
2. Click "Dashboard"
3. Go to "Requests" tab
4. **NEW REQUEST APPEARS WITHOUT PAGE REFRESH** (Supabase Realtime)
5. See requester message, quantity, etc.

### Step 7: Provider A Accepts Request
1. On dashboard, click "Accept" button
2. Status updates to "accepted"

### Step 8: Confirm Both Sides See Updates
- User B can go back to resource page and see request is accepted
- Provider can mark as "Completed"

## Project Structure

```
neednow/
├── app/
│   ├── page.tsx                   # Home/Discovery
│   ├── login/page.tsx             # Login
│   ├── signup/page.tsx            # Sign up
│   ├── publish/page.tsx           # Publish resource
│   ├── dashboard/page.tsx         # Provider dashboard (Realtime)
│   ├── resources/[id]/page.tsx   # Resource details
│   ├── layout.tsx                 # Root layout with AuthProvider
│   └── globals.css                # Global styles
├── components/
│   ├── Navbar.tsx                 # Navigation
│   ├── ResourceCard.tsx           # Resource card
│   └── CategoryFilter.tsx         # Category filter
├── lib/
│   ├── supabase.ts               # Supabase client
│   └── auth-context.tsx          # Auth context
├── .env.local                     # Environment variables
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Troubleshooting

### "Missing Supabase credentials"
- Check `.env.local` exists
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
- These must start with public key, never service role key

### "No resources available"
- Make sure you're logged in as a different user
- Publish at least one resource first
- Check resources appear on homepage

### Real-time requests not appearing
- Make sure Realtime is enabled in Supabase (Settings → Replication)
- Try refreshing the page (should still work immediately on Realtime-enabled setup)
- Check browser console for errors

### Database errors
- Verify RLS policies are correctly set up
- Check that `resource_offers` and `help_requests` tables exist
- Confirm indexes are created for performance

## Next Steps

After confirming the MVP works:

1. **Deploy to Vercel**
   - Push code to GitHub
   - Connect repository to Vercel
   - Add env variables

2. **Enhance visuals**
   - Add map view
   - Improve resource card animations
   - Add more category icons

3. **Add features**
   - Email notifications
   - User ratings
   - Bulk resource import

## Support

For questions, refer to:
- Full README.md for detailed docs
- Supabase docs: https://supabase.com/docs
- Next.js docs: https://nextjs.org/docs
