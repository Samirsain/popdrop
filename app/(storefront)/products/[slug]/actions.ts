"use server";

import { products } from "@/lib/catalog";
import { reviewInput } from "@/lib/reviews";
import { addReview, reviewsEnabled } from "@/lib/supabase/reviews";

/** `trap` is a field people never see; bots that fill it get a quiet success and nothing is saved. */
export async function submitReview(slug: unknown, input: unknown, trap: unknown): Promise<{ ok: true } | { error: string }> {
  if (typeof slug !== "string" || !products.some((product) => product.slug === slug)) return { error: "This product could not be found." };
  if (trap) return { ok: true };
  const review = reviewInput.safeParse(input);
  if (!review.success) return { error: review.error.issues[0]?.message ?? "Check your review and try again." };
  if (!reviewsEnabled()) return { error: "Reviews are not open yet." };
  try {
    if (await addReview(slug, review.data) === "limited") return { error: "You’ve written several reviews today. Try again tomorrow." };
  } catch (error) {
    console.error("Unable to save a review", error);
    return { error: "We couldn’t save your review. Try again in a moment." };
  }
  return { ok: true };
}
