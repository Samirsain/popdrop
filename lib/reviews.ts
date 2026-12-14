import { z } from "zod";

/** A photo or video a reviewer attached, stored in the public `review-media` bucket under `<review id>/<n>.<ext>`. */
export type ReviewMedia = { kind: "photo" | "video"; path: string; type: string };
export type Review = { id: string; rating: number; author: string; title: string; body: string; created_at: string; media?: ReviewMedia[] };

const MB = 1024 * 1024;
/** What a review can carry. The bucket itself also refuses other types and anything over 50 MB. */
export const mediaLimits = { photos: 4, videos: 1, photoBytes: 8 * MB, videoBytes: 50 * MB } as const;
export const mediaTypes: Record<string, { kind: ReviewMedia["kind"]; ext: string }> = {
  "image/jpeg": { kind: "photo", ext: "jpg" },
  "image/png": { kind: "photo", ext: "png" },
  "image/webp": { kind: "photo", ext: "webp" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/webm": { kind: "video", ext: "webm" },
  "video/quicktime": { kind: "video", ext: "mov" },
};
export const mediaAccept = Object.keys(mediaTypes).join(",");

const fits = (type: unknown, size: unknown) => {
  const known = typeof type === "string" ? mediaTypes[type] : undefined;
  return known && typeof size === "number" && Number.isFinite(size) && size > 0
    && size <= (known.kind === "photo" ? mediaLimits.photoBytes : mediaLimits.videoBytes) ? known : undefined;
};
const tooMany = (kinds: ReviewMedia["kind"][]) =>
  kinds.filter((kind) => kind === "photo").length > mediaLimits.photos || kinds.filter((kind) => kind === "video").length > mediaLimits.videos;

/** The files a reviewer wants to attach ({ type, size } each), checked before any upload link is made. */
export function checkMedia(files: unknown): { files: { type: string; size: number; kind: ReviewMedia["kind"]; ext: string }[] } | { error: string } {
  if (files === undefined) return { files: [] };
  if (!Array.isArray(files)) return { error: "Check your photos and videos and try again." };
  const checked = [];
  for (const file of files) {
    const known = file && typeof file === "object" ? fits(file.type, file.size) : undefined;
    if (!known) return { error: "Add JPG, PNG or WebP photos up to 8 MB, or an MP4, WebM or MOV video up to 50 MB." };
    checked.push({ type: file.type as string, size: file.size as number, ...known });
  }
  if (tooMany(checked.map(({ kind }) => kind))) return { error: "Add up to 4 photos and 1 video." };
  return { files: checked };
}

/**
 * The media of one review, rebuilt from what actually landed in storage under its folder. Null when anything there breaks
 * the rules (wrong name, type or size, or too many), so a tampered upload attaches nothing.
 */
export function mediaFromObjects(reviewId: string, objects: { name: string; metadata?: { mimetype?: unknown; size?: unknown } | null }[]): ReviewMedia[] | null {
  const media: (ReviewMedia & { order: number })[] = [];
  for (const { name, metadata } of objects) {
    const match = /^([1-5])\.([a-z0-9]+)$/.exec(name);
    const known = fits(metadata?.mimetype, metadata?.size);
    if (!match || !known || known.ext !== match[2]) return null;
    media.push({ kind: known.kind, path: `${reviewId}/${name}`, type: metadata!.mimetype as string, order: Number(match[1]) });
  }
  if (tooMany(media.map(({ kind }) => kind))) return null;
  return media.sort((a, b) => a.order - b.order).map(({ kind, path, type }) => ({ kind, path, type }));
}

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
