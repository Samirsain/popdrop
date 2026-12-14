"use server";

import { products } from "@/lib/catalog";
import { checkMedia, reviewInput } from "@/lib/reviews";
import { addReview, attachMedia, mediaToken, mediaTokenValid, mediaUploadLinks, reviewsEnabled } from "@/lib/supabase/reviews";
import { z } from "zod";

type Submitted = { ok: true; media?: { id: string; token: string; links: string[] }; mediaError?: string } | { error: string };

/**
 * `trap` is a field people never see; bots that fill it get a quiet success and nothing is saved. `files` lists the
 * photos and videos ({ type, size }) the reviewer chose: they're checked before the review is saved, and each gets a
 * one-time upload link once it is.
 */
export async function submitReview(slug: unknown, input: unknown, trap: unknown, files?: unknown): Promise<Submitted> {
  if (typeof slug !== "string" || !products.some((product) => product.slug === slug)) return { error: "This product could not be found." };
  if (trap) return { ok: true };
  const review = reviewInput.safeParse(input);
  if (!review.success) return { error: review.error.issues[0]?.message ?? "Check your review and try again." };
  const media = checkMedia(files);
  if ("error" in media) return { error: media.error };
  if (!reviewsEnabled()) return { error: "Reviews are not open yet." };
  let saved;
  try {
    saved = await addReview(slug, review.data);
  } catch (error) {
    console.error("Unable to save a review", error);
    return { error: "We couldn’t save your review. Try again in a moment." };
  }
  if (saved === "limited") return { error: "You’ve written several reviews today. Try again tomorrow." };
  if (!media.files.length) return { ok: true };
  try {
    return { ok: true, media: { id: saved.id, token: mediaToken(saved.id), links: await mediaUploadLinks(saved.id, media.files) } };
  } catch (error) {
    console.error("Unable to prepare review uploads", error);
    return { ok: true, mediaError: "Your review is live, but its photos and videos couldn’t be uploaded." };
  }
}

const reviewId = z.uuid();

/** After the browser has uploaded, attaches the review's files. Only the token from submitReview opens this. */
export async function attachReviewMedia(id: unknown, token: unknown): Promise<{ attached: number } | { error: string }> {
  const parsed = reviewId.safeParse(id);
  if (!parsed.success || !reviewsEnabled() || !mediaTokenValid(parsed.data, token)) return { error: "These photos and videos couldn’t be added." };
  try {
    const attached = await attachMedia(parsed.data);
    return attached === null ? { error: "These photos and videos couldn’t be added." } : { attached };
  } catch (error) {
    console.error("Unable to attach review media", error);
    return { error: "These photos and videos couldn’t be added." };
  }
}
