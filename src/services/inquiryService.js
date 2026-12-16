
import { supabase } from "../lib/supabaseClient";

import {
  validateContactForm,
} from "../utils/contactValidation";

const validStatuses = [
  "new",
  "in-progress",
  "resolved",
  "closed",
];


// =========================================
// ADMIN AUTHORIZATION
// =========================================

async function verifyAdminAccess() {
  const { data, error } =
    await supabase.rpc("is_admin");

  if (error) {
    throw new Error(error.message);
  }

  if (data !== true) {
    throw new Error(
      "Administrator access is required."
    );
  }
}


// =========================================
// SUBMIT CONTACT INQUIRY
// =========================================

export async function submitInquiry(formData) {
  const errors =
    validateContactForm(formData);

  if (Object.keys(errors).length > 0) {
    throw new Error(
      "Please correct the form information."
    );
  }

  const id = crypto.randomUUID();

  const values = {
    id,

    name: formData.name.trim(),

    email: formData.email
      .trim()
      .toLowerCase(),

    phone:
      formData.phone?.trim() || null,

    category: formData.category,

    subject: formData.subject.trim(),

    message: formData.message.trim(),

    consent: formData.consent === true,
  };

  const { error } = await supabase
    .from("contact_inquiries")
    .insert(values);

  
    if (error) {
    if (
        error.message?.includes(
        "CONTACT_DUPLICATE"
        )
    ) {
        throw new Error(
        "You have already submitted this message recently."
        );
    }

    if (
        error.message?.includes(
        "CONTACT_RATE_LIMIT"
        )
    ) {
        throw new Error(
        "You have submitted too many inquiries. Please try again later."
        );
    }

    console.error(
        "Inquiry submission failed:",
        error.code
    );

    throw new Error(
        "Unable to submit your inquiry. Please try again."
    );
    }

  return {
    success: true,
    id,
    reference: `IM-${id.toUpperCase()}`,
    name: values.name,
    submittedAt: new Date().toISOString(),
    simulated: false,
  };
}


// =========================================
// GET ALL INQUIRIES - ADMIN
// =========================================

export async function getAdminInquiries() {
  await verifyAdminAccess();

  const inquiries = [];

  const pageSize = 100;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(
        offset,
        offset + pageSize - 1
      );

    if (error) {
      throw new Error(error.message);
    }

    inquiries.push(...(data || []));

    if (!data || data.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return inquiries;
}


// =========================================
// GET SINGLE INQUIRY - ADMIN
// =========================================

export async function getAdminInquiry(id) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}


// =========================================
// UPDATE INQUIRY - ADMIN
// =========================================

export async function updateInquiry(
  id,
  status,
  adminNotes = ""
) {
  await verifyAdminAccess();

  if (!validStatuses.includes(status)) {
    throw new Error(
      "Invalid inquiry status."
    );
  }

  const notes = String(adminNotes).trim();

  if (notes.length > 3000) {
    throw new Error(
      "Admin notes cannot exceed 3000 characters."
    );
  }

  const { data, error } = await supabase
    .from("contact_inquiries")
    .update({
      status,
      admin_notes: notes,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}


// =========================================
// DELETE INQUIRY - ADMIN
// =========================================

export async function deleteInquiry(id) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("contact_inquiries")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}


// =========================================
// INQUIRY STATISTICS
// =========================================

export function getInquiryStats(inquiries) {
  return {
    total: inquiries.length,

    new: inquiries.filter(
      (item) => item.status === "new"
    ).length,

    inProgress: inquiries.filter(
      (item) => item.status === "in-progress"
    ).length,

    resolved: inquiries.filter(
      (item) => item.status === "resolved"
    ).length,

    closed: inquiries.filter(
      (item) => item.status === "closed"
    ).length,
  };
}
