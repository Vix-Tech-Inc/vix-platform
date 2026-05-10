import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// ─── Public client (browser) ─────────────────────────────────
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Admin client (server only) ──────────────────────────────
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Add this above your Lead type
export type UploadedFile = {
  name: string;
  url: string;
  size: number;
  type: string;
  uploaded_at?: string;
};

// ─── Database Types ───────────────────────────────────────────
export type Lead = {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  country_code?: string;
  city?: string;
  currency?: string;
  language?: string;
  service_interest?: string;
  project_description?: string;
  budget_range?: string;
  timeline?: string;
  requirements?: string[];
  lead_score: number;
  status: string;
  priority: string;
  source?: string;
  uploaded_files?: UploadedFile[];
  notes?: string;
  assigned_to?: string;
  is_archived: boolean;
  tags?: string[];
};

export type Conversation = {
  id: string;
  created_at: string;
  updated_at: string;
  lead_id?: string;
  session_id: string;
  language?: string;
  country?: string;
  currency?: string;
  mode?: string;
  message_count: number;
  duration_seconds?: number;
  files_uploaded?: number;
  ai_provider?: string;
  is_active: boolean;
  ended_at?: string;
};

export type Message = {
  id: string;
  created_at: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  ai_provider?: string;
  tokens_used?: number;
  response_time_ms?: number;
  language?: string;
};

export type ContactSubmission = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service?: string;
  budget?: string;
  message: string;
  country?: string;
  currency?: string;
  status: string;
  lead_id?: string;
};

export type AnalyticsEvent = {
  id: string;
  created_at: string;
  event_type: string;
  event_name: string;
  properties?: Record<string, string | number | boolean | null | Record<string, string | number | boolean | null>>;
  session_id?: string;
  lead_id?: string;
  country?: string;
  country_code?: string;
  city?: string;
  language?: string;
};