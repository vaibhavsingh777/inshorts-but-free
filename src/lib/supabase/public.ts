import "server-only";
import { createClient } from "@supabase/supabase-js";

// Cookie-free client for public reads (clues, challenge scores) in places
// with no user session, like link-preview images and page metadata.
export function getSupabasePublic() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
