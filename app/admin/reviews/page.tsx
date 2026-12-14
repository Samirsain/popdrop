import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, EyeOff } from "lucide-react";
import { requireAdmin } from "@/lib/admin-access";
import { findProduct } from "@/lib/catalog";
import { adminReviews, mediaUrl, reviewsEnabled } from "@/lib/supabase/reviews";
import { signOut } from "../actions";
import { removeReview, toggleReview } from "./actions";

export const metadata: Metadata = { title: "Reviews", robots: { index: false, follow: false } };

const reviewDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function ReviewsDesk({ searchParams }: { searchParams: Promise<{ failed?: string }> }) {
  const { credential } = await requireAdmin();
  const { failed } = await searchParams;
  const header = (
    <div className="desk-title">
      <div><h1>Reviews</h1><p>Hide a review to take it off the store, or delete it with its photos and video for good.</p></div>
      {credential && <form action={signOut}><button className="button button-outline" type="submit">Sign out</button></form>}
    </div>
  );

  if (!credential) {
    return <>{header}<div className="desk-card desk-empty"><h2>Sign-in needed</h2>
      <p>Anyone can open the desk while it has no access token, so reviews can only be changed after sign-in. Set <code>POPDROPS_ADMIN_TOKEN</code> (10 characters or more) and sign in at <Link href="/admin/login">/admin/login</Link>.</p></div></>;
  }
  if (!reviewsEnabled()) {
    return <>{header}<div className="desk-card desk-empty"><h2>Reviews aren’t connected</h2><p>Set the three Supabase values in the environment to manage reviews here.</p></div></>;
  }
  const reviews = await adminReviews();
  if (!reviews) {
    return <>{header}<div className="desk-card desk-empty"><h2>Reviews could not load</h2><p>Check the Supabase connection and try again.</p><Link className="button button-primary" href="/admin/reviews">Try again</Link></div></>;
  }
  const hidden = reviews.filter((review) => review.hidden).length;

  return (
    <>
      {header}
      <p className="desk-mode">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}{hidden ? `, ${hidden} hidden` : ""}. Newest first.</p>
      {failed && <p className="desk-alert" role="alert">That change didn’t go through. Try again.</p>}
      {reviews.length === 0 ? <div className="desk-card desk-empty"><h2>No reviews yet</h2><p>New reviews appear here as soon as they’re posted.</p></div> : (
        <ol className="desk-reviews" role="list">
          {reviews.map((review) => {
            const product = findProduct(review.product_slug);
            return (
              <li key={review.id} className="desk-card desk-review" data-hidden={review.hidden}>
                <div className="desk-review-head">
                  <Link href={`/products/${review.product_slug}#reviews`} target="_blank">{product?.name ?? review.product_slug} <ArrowUpRight size={14} aria-hidden="true" /></Link>
                  <span className="desk-review-status">{review.hidden ? <><EyeOff size={14} aria-hidden="true" /> Hidden</> : "Live"}</span>
                </div>
                <p className="desk-review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}<span aria-hidden="true">{"★".repeat(5 - review.rating)}</span></p>
                {review.title && <h2>{review.title}</h2>}
                <p>{review.body}</p>
                {review.media?.length ? (
                  <ul className="desk-review-media" role="list">
                    {review.media.map((item, index) => (
                      <li key={item.path}>
                        {item.kind === "photo"
                          ? <a href={mediaUrl(item.path)} target="_blank" rel="noopener"><Image src={mediaUrl(item.path)} alt={`Photo ${index + 1}`} fill sizes="80px" /></a>
                          : <video src={mediaUrl(item.path)} controls preload="metadata" playsInline aria-label="Review video" />}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="desk-review-by">{review.author} · <time dateTime={review.created_at}>{reviewDate.format(new Date(review.created_at))}</time></p>
                <div className="desk-review-actions">
                  <form action={toggleReview}>
                    <input type="hidden" name="id" value={review.id} />
                    <input type="hidden" name="hidden" value={String(!review.hidden)} />
                    <button className="button button-outline" type="submit">{review.hidden ? "Show on store" : "Hide from store"}</button>
                  </form>
                  {/* Two steps, so a stray click can't delete: open, then confirm. */}
                  <details className="desk-review-delete">
                    <summary>Delete…</summary>
                    <form action={removeReview}>
                      <input type="hidden" name="id" value={review.id} />
                      <p>This removes the review and its photos and video for good.</p>
                      <button className="button desk-danger" type="submit">Delete for good</button>
                    </form>
                  </details>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
