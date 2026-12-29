import Image from "next/image";
import { summarize, type Review } from "@/lib/reviews";
import { mediaUrl } from "@/lib/supabase/reviews";
import { ReviewForm, Stars } from "./review-form";

const firstShown = 6;
const reviewDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function ReviewItem({ review }: { review: Review }) {
  return (
    <li className="review">
      <Stars value={review.rating} label={`${review.rating} out of 5 stars`} />
      {review.title && <h3>{review.title}</h3>}
      <p>{review.body}</p>
      {review.media?.length ? (
        <ul className="review-media" role="list">
          {review.media.map((item, index) => (
            <li key={item.path}>
              {item.kind === "photo"
                ? <a href={mediaUrl(item.path)} target="_blank" rel="noopener">
                    <Image src={mediaUrl(item.path)} alt={`Photo ${index + 1} from ${review.author}’s review`} fill sizes="112px" />
                  </a>
                : <video src={mediaUrl(item.path)} controls preload="metadata" playsInline aria-label={`Video from ${review.author}’s review`} />}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="review-by">{review.author} · <time dateTime={review.created_at}>{reviewDate.format(new Date(review.created_at))}</time></p>
    </li>
  );
}

const summaryOf = (reviews: Review[] | null) => summarize(reviews?.map(({ rating }) => rating) ?? []);

/** The stars under the product title, linking to the reviews. Nothing when they could not load. */
export async function ProductRating({ reviews: loading }: { reviews: Promise<Review[] | null> }) {
  const reviews = await loading;
  if (!reviews) return null;
  const { average, count } = summaryOf(reviews);
  return (
    <a className="pdp-rating" href="#reviews">
      {count ? <><Stars value={average} /><span className="num" aria-hidden="true">{average.toFixed(1)}</span>
        <span>{count} {count === 1 ? "review" : "reviews"}</span></> : <span>No reviews yet. Write the first.</span>}
    </a>
  );
}

/** Holds the section's place, and the #reviews link, until the reviews arrive. */
export function ReviewsLoading() {
  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container reviews-layout">
        <div className="reviews-summary"><h2 id="reviews-title">Reviews</h2><p className="reviews-empty">Loading reviews…</p></div>
      </div>
    </section>
  );
}

/** `reviews` resolves to null when reviews are off or could not load; `open` says whether new ones can be written. */
export async function ProductReviews({ slug, name, reviews: loading, open }: { slug: string; name: string; reviews: Promise<Review[] | null> | null; open: boolean }) {
  const reviews = await loading;
  const summary = summaryOf(reviews);
  const first = reviews?.slice(0, firstShown) ?? [];
  const rest = reviews?.slice(firstShown) ?? [];
  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container reviews-layout">
        <div className="reviews-summary">
          <h2 id="reviews-title">Reviews</h2>
          {summary.count ? <>
            <p className="reviews-average"><span className="num" aria-hidden="true">{summary.average.toFixed(1)}</span><Stars value={summary.average} /></p>
            <p className="reviews-count">Based on {summary.count} {summary.count === 1 ? "review" : "reviews"}</p>
            <ul className="reviews-bars" role="list">
              {summary.counts.map((count, index) => (
                <li key={index}>
                  <span>{5 - index} star</span>
                  <span className="reviews-bar" aria-hidden="true"><span style={{ width: `${(count / summary.count) * 100}%` }} /></span>
                  <span className="num">{count}<span className="sr-only"> {count === 1 ? "review" : "reviews"}</span></span>
                </li>
              ))}
            </ul>
          </> : <p className="reviews-empty">{!open ? "Reviews open soon." : reviews === null ? "Reviews couldn’t load right now. Refresh to try again."
            : <>No reviews yet. Be the first to review the {name}.</>}</p>}
          {open && <ReviewForm slug={slug} name={name} />}
        </div>
        {first.length > 0 && (
          <div className="reviews-list">
            <ol role="list">{first.map((review) => <ReviewItem key={review.id} review={review} />)}</ol>
            {rest.length > 0 && (
              <details className="reviews-more">
                <summary>Show {rest.length} more {rest.length === 1 ? "review" : "reviews"}</summary>
                <ol role="list">{rest.map((review) => <ReviewItem key={review.id} review={review} />)}</ol>
              </details>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
