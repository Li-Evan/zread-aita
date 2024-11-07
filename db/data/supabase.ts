import { createBrowserClient } from "@supabase/ssr";

export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    // "https://kmdkuionbdoufonyorbx.supabase.co",
    // "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImttZGt1aW9uYmRvdWZvbnlvcmJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjM4NDEyNjAsImV4cCI6MjAzOTQxNzI2MH0.nk2cf_1d3iN4qY82BAzNuSf3QrCDFI0EEc-dIqf4I6U"
  );
};

export const supabase = createClient();
