"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-access";
import { deleteReview, setReviewHidden } from "@/lib/supabase/reviews";

const reviewId = z.uuid();

/** Moderation needs a signed-in admin. The open demo desk (no POPDROPS_ADMIN_TOKEN) can look, never change. */
async function moderator(form: FormData) {
  const { credential } = await requireAdmin();
  const id = reviewId.safeParse(form.get("id"));
  if (!credential || !id.success) redirect("/admin/reviews");
  return id.data;
}

export async function toggleReview(form: FormData) {
  const id = await moderator(form);
  try {
    await setReviewHidden(id, form.get("hidden") === "true");
  } catch (error) {
    console.error("Unable to change a review", error);
    redirect("/admin/reviews?failed=1");
  }
  revalidatePath("/admin/reviews");
}

export async function removeReview(form: FormData) {
  const id = await moderator(form);
  try {
    await deleteReview(id);
  } catch (error) {
    console.error("Unable to delete a review", error);
    redirect("/admin/reviews?failed=1");
  }
  revalidatePath("/admin/reviews");
}
