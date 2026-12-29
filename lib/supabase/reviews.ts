import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { customerClient, orderWriter, supabaseOrigin } from "./client";
import { mediaFromObjects, type Review, type ReviewInput } from "../reviews";

const dailyLimit = 5;
const bucket = "review-media";
// Signed upload links last two hours; a review takes its media within that window or not at all.
const mediaWindow = 2 * 3_600_000;

/** Reviews need both keys: visitors read with the publishable key, the store writes with the secret key. */
export const reviewsEnabled = () => Boolean(orderWriter());

/** Newest first. Null when the database could not be read, so the page can say so instead of showing none. */
export async function getReviews(slug: string): Promise<Review[] | null> {
  const client = customerClient();
  if (!client) return null;
  // ponytail: the summary counts the newest 200; aggregate in SQL once a product passes that.
  const { data, error } = await client.from("popdrops_reviews").select("id,rating,author,title,body,created_at,media")
    .eq("product_slug", slug).order("created_at", { ascending: false }).limit(200)
    // Covers supabase-js's retries too: a paused or stuck database must not keep the page loading.
    .abortSignal(AbortSignal.timeout(4000));
  if (error) {
    console.error("Unable to read reviews", error.code);
    return null;
  }
  return data as Review[];
}

/** Saves a validated review and returns its id, or "limited" once this network has written its reviews for the day. */
export async function addReview(slug: string, review: ReviewInput): Promise<{ id: string } | "limited"> {
  const client = orderWriter();
  const key = process.env.POPDROPS_SUPABASE_SECRET_KEY?.trim();
  if (!client || !key) throw new Error("Review storage is unavailable.");
  const jar = await headers();
  const address = jar.get("x-forwarded-for")?.split(",")[0]?.trim() || jar.get("x-real-ip") || "unknown";
  // ponytail: one limit per network address; shared mobile networks share it, so raise dailyLimit if real reviewers hit it.
  const writer = createHmac("sha256", key).update(`review-writer:${address}`).digest("base64url");
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { count, error } = await client.from("popdrops_reviews").select("id", { count: "exact", head: true })
    .eq("writer", writer).gte("created_at", since);
  if (error) throw new Error(`Review limit check returned ${error.code}.`);
  if ((count ?? 0) >= dailyLimit) return "limited";
  const { data, error: insertError } = await client.from("popdrops_reviews").insert({ product_slug: slug, writer, ...review }).select("id").single();
  if (insertError || !data) throw new Error(`Review storage returned ${insertError?.code}.`);
  return { id: data.id as string };
}

/** Public URL of a review photo or video. */
export const mediaUrl = (path: string) => `${supabaseOrigin()}/storage/v1/object/public/${bucket}/${path}`;

/** Proof that the caller just wrote this review: only the server can make it, and only for its own reviews. */
export function mediaToken(reviewId: string) {
  const key = process.env.POPDROPS_SUPABASE_SECRET_KEY?.trim();
  if (!key) throw new Error("Review storage is unavailable.");
  return createHmac("sha256", key).update(`review-media:${reviewId}`).digest("base64url");
}
export function mediaTokenValid(reviewId: string, token: unknown) {
  if (typeof token !== "string") return false;
  const expected = Buffer.from(mediaToken(reviewId)), given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** One signed upload link per checked file, at <review id>/<n>.<ext>. The browser sends each file straight to storage. */
export async function mediaUploadLinks(reviewId: string, files: { ext: string }[]) {
  const client = orderWriter();
  if (!client) throw new Error("Review storage is unavailable.");
  return Promise.all(files.map(async ({ ext }, index) => {
    const { data, error } = await client.storage.from(bucket).createSignedUploadUrl(`${reviewId}/${index + 1}.${ext}`);
    if (error || !data) throw new Error(`Media upload link failed: ${error?.message}`);
    return data.signedUrl;
  }));
}

/**
 * Attaches what actually landed in the review's folder, once, within two hours of the review. Returns how many files
 * were attached, or null when the review can't take media (unknown, too old, already has some, or a file breaks the rules).
 */
export async function attachMedia(reviewId: string) {
  const client = orderWriter();
  if (!client) throw new Error("Review storage is unavailable.");
  const { data: review, error } = await client.from("popdrops_reviews").select("created_at,media").eq("id", reviewId).maybeSingle();
  if (error) throw new Error(`Review read returned ${error.code}.`);
  if (!review || (review.media as unknown[]).length || Date.now() - Date.parse(review.created_at) > mediaWindow) return null;
  const { data: objects, error: listError } = await client.storage.from(bucket).list(reviewId, { limit: 10 });
  if (listError) throw new Error(`Media list failed: ${listError.message}`);
  const media = mediaFromObjects(reviewId, objects ?? []);
  if (!media) return null;
  if (!media.length) return 0;
  const { error: updateError } = await client.from("popdrops_reviews").update({ media }).eq("id", reviewId);
  if (updateError) throw new Error(`Media attach returned ${updateError.code}.`);
  return media.length;
}

export type AdminReview = Review & { product_slug: string; hidden: boolean };

/** Every review, hidden ones included, newest first, for the admin desk. Null when storage can't be read. */
export async function adminReviews(limit = 200): Promise<AdminReview[] | null> {
  const client = orderWriter();
  if (!client) return null;
  const { data, error } = await client.from("popdrops_reviews").select("id,product_slug,rating,author,title,body,created_at,media,hidden")
    .order("created_at", { ascending: false }).limit(limit);
  if (error) {
    console.error("Unable to read reviews for the desk", error.code);
    return null;
  }
  return data as AdminReview[];
}

/** Takes a review off the store, or puts it back. Its photos and video go and come with it. */
export async function setReviewHidden(id: string, hidden: boolean) {
  const client = orderWriter();
  if (!client) throw new Error("Review storage is unavailable.");
  const { error } = await client.from("popdrops_reviews").update({ hidden }).eq("id", id);
  if (error) throw new Error(`Review update returned ${error.code}.`);
}

/** Deletes a review for good: its photos and video first, then the review. */
export async function deleteReview(id: string) {
  const client = orderWriter();
  if (!client) throw new Error("Review storage is unavailable.");
  const { data: objects, error: listError } = await client.storage.from(bucket).list(id, { limit: 20 });
  if (listError) throw new Error(`Media list failed: ${listError.message}`);
  if (objects?.length) {
    const { error } = await client.storage.from(bucket).remove(objects.map(({ name }) => `${id}/${name}`));
    if (error) throw new Error(`Media delete failed: ${error.message}`);
  }
  const { error } = await client.from("popdrops_reviews").delete().eq("id", id);
  if (error) throw new Error(`Review delete returned ${error.code}.`);
}
