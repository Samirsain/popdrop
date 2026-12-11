import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { customerClient, orderWriter } from "./client";
import type { Review, ReviewInput } from "../reviews";

const dailyLimit = 5;

/** Reviews need both keys: visitors read with the publishable key, the store writes with the secret key. */
export const reviewsEnabled = () => Boolean(orderWriter());

/** Newest first. Null when the database could not be read, so the page can say so instead of showing none. */
export async function getReviews(slug: string): Promise<Review[] | null> {
  const client = customerClient();
  if (!client) return null;
  // ponytail: the summary counts the newest 200; aggregate in SQL once a product passes that.
  const { data, error } = await client.from("popdrops_reviews").select("id,rating,author,title,body,created_at")
    .eq("product_slug", slug).order("created_at", { ascending: false }).limit(200);
  if (error) {
    console.error("Unable to read reviews", error.code);
    return null;
  }
  return data as Review[];
}

/** Saves a validated review, or returns "limited" once this network has written its reviews for the day. */
export async function addReview(slug: string, review: ReviewInput) {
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
  const { error: insertError } = await client.from("popdrops_reviews").insert({ product_slug: slug, writer, ...review });
  if (insertError) throw new Error(`Review storage returned ${insertError.code}.`);
  return "saved";
}
