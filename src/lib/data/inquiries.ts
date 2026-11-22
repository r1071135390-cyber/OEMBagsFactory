import { isSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Inquiry } from "@/types/database";

/**
 * RFQ reads for the admin back office.
 *
 * The `inquiries` table is RLS deny-all for the public, so the admin area
 * reads it through the service-role client on the server.
 */

/** Every RFQ, newest first. */
export async function listInquiries(): Promise<Inquiry[]> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return [];
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[inquiries] query failed:", error.message);
    return [];
  }

  return (data ?? []) as Inquiry[];
}

/** One RFQ by its internal id. */
export async function getInquiryById(id: string): Promise<Inquiry | null> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[inquiries] lookup failed:", error.message);
    return null;
  }

  return (data as Inquiry | null) ?? null;
}
