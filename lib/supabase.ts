import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ResourceOffer = {
  id: string;
  provider_id: string;
  title: string;
  description: string;
  category: string;
  quantity: number;
  location_name: string;
  latitude?: number;
  longitude?: number;
  contact_phone?: string;
  status: 'available' | 'partially_fulfilled' | 'fulfilled';
  created_at: string;
  provider?: { email: string };
};

export type HelpRequest = {
  id: string;
  offer_id: string;
  requester_id: string;
  provider_id: string;
  message: string;
  quantity_requested: number;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  created_at: string;
  offer?: ResourceOffer;
  requester?: { email: string };
};
