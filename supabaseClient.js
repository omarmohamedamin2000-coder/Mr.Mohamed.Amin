import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://dvontrckpjyaaasoxiwq.supabase.co"; // No trailing slash, no query string
const SUPABASE_ANON_KEY = "sb_publishable_k5XklCXq3OuOhIMAMIBLBQ_yQgiy-Lr";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
