"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Inquiry } from "@/types/database";
import type { InquiryFormState } from "@/app/inquiry/state";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Handles an RFQ submission.
 *
 * The form is a Server Action so it works without JavaScript. Inquiries are
 * written through the service-role client because RLS intentionally blocks
 * anonymous writes to the `inquiries` table.
 */
export async function submitInquiry(
  _prevState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const companyName = readString(formData, "company_name");
  const contactName = readString(formData, "contact_name");
  const email = readString(formData, "email");
  const quantity = Number(readString(formData, "quantity"));
  const productSlug = readString(formData, "product_slug");
  const message = readString(formData, "message");
  const material = readString(formData, "material");
  const country = readString(formData, "country");
  const phone = readString(formData, "phone");
  const targetPriceRaw = readString(formData, "target_price");

  const errors: string[] = [];
  if (!companyName) errors.push("Company name is required.");
  if (!contactName) errors.push("Contact name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("A valid business email is required.");
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    errors.push("Quantity must be a positive number.");
  }

  if (errors.length > 0) {
    return { status: "error", message: errors.join(" ") };
  }

  const customizations = formData
    .getAll("customizations")
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  const payload = {
    company_name: companyName,
    contact_name: contactName,
    email,
    phone: phone || null,
    country: country || null,
    quantity,
    material: material || null,
    target_price: targetPriceRaw ? Number(targetPriceRaw) : null,
    currency: "USD",
    product_slug: productSlug || null,
    customizations,
    message: message || null,
  };

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn(
      "[inquiry] Supabase is not configured — RFQ received but not persisted:",
      payload,
    );
    return {
      status: "success",
      message:
        "Your request has been recorded. Our sales team will reply within one working day.",
      reference: "RFQ-PREVIEW",
    };
  }

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("inquiries")
    .insert(payload)
    .select("reference")
    .single();

  if (error) {
    console.error("[inquiry] insert failed:", error.message);
    return {
      status: "error",
      message:
        "We could not save your request. Please email us directly and we will pick it up right away.",
    };
  }

  revalidatePath("/inquiry");

  return {
    status: "success",
    message:
      "Your request has been received. Our sales team will reply within one working day.",
    reference: (data as Pick<Inquiry, "reference">).reference,
  };
}
