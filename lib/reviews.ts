import { z } from "zod";

export type Review = { id: string; rating: number; author: string; title: string; body: string; created_at: string };

// Anyone can write a review without signing in, so links, the usual spam payload, are refused outright.
const noLinks = (text: string) => !/https?:\/\/|www\./i.test(text);
const linkMessage = "Links aren’t allowed in reviews.";

export const reviewInput = z.object({
  rating: z.number().int().min(1, "Choose a star rating.").max(5, "Choose a star rating."),
  author: z.string().trim().min(2, "Enter your name.").max(40, "Keep your name under 40 characters.").refine(noLinks, linkMessage),
  title: z.string().trim().max(80, "Keep the title under 80 characters.").refine(noLinks, linkMessage),
  body: z.string().trim().min(10, "Write at least 10 characters.").max(1000, "Keep your review under 1,000 characters.").refine(noLinks, linkMessage),
});
export type ReviewInput = z.infer<typeof reviewInput>;

/** Average to one decimal and how many reviews gave each star, from 5 down to 1. */
export function summarize(ratings: number[]) {
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return {
    count: ratings.length,
    average: ratings.length ? Math.round((total / ratings.length) * 10) / 10 : 0,
    counts: [5, 4, 3, 2, 1].map((star) => ratings.filter((rating) => rating === star).length),
  };
}
export type ReviewSummary = ReturnType<typeof summarize>;
