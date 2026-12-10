# NeedNow - Real-Time Community Resource Network

Help is closer than you think. NeedNow connects people who need essential resources with nearby residents, volunteers, businesses, and organizations that can provide them.

## Product Vision

NeedNow is a real-time platform for emergency resource coordination. During crises like power outages, natural disasters, or public emergencies, users can:

- **Discover** available resources (water, food, charging stations, shelter, transportation, medical supplies)
- **Publish** resources they can offer
- **Request** help from nearby providers
- **Manage** requests in real-time with live notifications

## MVP Features

### 1. Landing & Discovery Page
- Browse available resources by category
- Search resources by title, description, or location
- Filter by resource type (Water, Food, Charging, Shelter, Transport, Medical, Other)
- Real-time resource availability from Supabase

### 2. Authentication
- Supabase email/password authentication
- Session persistence
- Protected provider actions
- Sign up / Login / Logout

### 3. Publish Resource
- Create resource offers with title, description, category
- Specify quantity, location, contact information
- Optional latitude/longitude for precise location
- All offers stored in Supabase

### 4. Resource Details & Requests
- View full resource details
- Request resources with quantity and message
- Prevents self-requesting own resources
- Real-time request confirmation

### 5. Provider Dashboard
- View all published resources
- Manage incoming help requests
- Accept/reject/complete requests
- **Real-time notifications** for new requests (no page refresh needed)

### 6. Real-time Functionality
- Supabase Realtime subscriptions
- Live request notifications
- Instant dashboard updates
- Clean subscriptions on component unmount

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Deployment**: Vercel
- **Icons**: Lucide React

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Supabase account

### 1. Clone & Install

```bash
npm install
```

### 2. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for initialization

### 3. Create Database Schema

In Supabase SQL Editor, run the following:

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

### 4. Configure Environment Variables

1. Get your Supabase credentials:
   - Go to Supabase Project Settings → API
   - Copy `Project URL` and `anon public` key

2. Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
neednow/
├── app/
│   ├── layout.tsx                 # Root layout with AuthProvider
│   ├── globals.css                # Global styles
│   ├── page.tsx                   # Home/Discovery page
│   ├── login/page.tsx             # Login page
│   ├── signup/page.tsx            # Sign up page
│   ├── publish/page.tsx           # Publish resource page
│   ├── dashboard/page.tsx         # Provider dashboard (with Realtime)
│   └── resources/[id]/page.tsx   # Resource details & request page
├── components/
│   ├── Navbar.tsx                 # Navigation bar
│   ├── ResourceCard.tsx           # Resource card component
│   └── CategoryFilter.tsx         # Category filter buttons
├── lib/
│   ├── supabase.ts               # Supabase client & types
│   └── auth-context.tsx          # Authentication context
├── .env.local                     # Environment variables (not in git)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Workflow: Complete Scenario

This MVP demonstrates a complete emergency coordination flow:

### Provider A (Offers Help)
1. Sign up at `/signup`
2. Go to `/publish`
3. Create resource: "Drinking water available" with quantity 20, location "Main Street Park"
4. Resource appears on home page

### User B (Seeks Help)
1. Sign up at `/signup`
2. Browse home page at `/`
3. Find Provider A's water offer
4. Click resource card → go to `/resources/[id]`
5. Click "Request This Resource"
6. Enter quantity: 2 and message
7. Submit request

### Provider A (Receives Request - Live!)
1. At `/dashboard`
2. **Without refreshing**, new request appears in "Requests" tab (Realtime)
3. Sees User B's message and requested quantity
4. Clicks "Accept" to fulfill request
5. Request status updates in real-time

### User B (Sees Update)
1. Sees confirmation that request was accepted
2. Can navigate back to view request status

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Production Checklist

- [ ] RLS policies are correctly configured
- [ ] Environment variables are set
- [ ] Supabase Realtime is enabled
- [ ] SSL certificate is active
- [ ] Email verification is configured (optional)
- [ ] Rate limiting is considered (Vercel + Supabase)
- [ ] Analytics/monitoring is set up

## Design System

### Colors
- **Primary**: Emerald Green (#10b981)
- **Navy**: Dark navy (#0f172a)
- **Backgrounds**: White, Gray (#f9fafb)
- **Accent**: Emerald shades for CTAs

### Typography
- **Headings**: Bold, navy color
- **Body**: Gray text, 14-16px
- **Input focus**: Emerald ring outline

### Components
- Rounded corners on cards (8px)
- Subtle shadows for depth
- Border for subtle separation
- Full-width responsive layout

## Performance Considerations

- **Code Splitting**: Next.js App Router automatic splitting
- **Images**: Use next/image for optimization (not used in MVP)
- **Bundle Size**: ~200KB (with dependencies)
- **Realtime**: Only subscribe when needed, clean up on unmount
- **Database**: Indexes on provider_id, offer_id, category, status

## Future Enhancements

- Map view with location-based discovery
- Notifications via email/SMS
- Rating and review system
- Emergency alerts and broadcasting
- Multi-language support
- Mobile app (React Native)
- Payment integration for businesses
- API for third-party integrations

## Support

For issues, questions, or feature requests, please open an issue in the repository.

## License

MIT
