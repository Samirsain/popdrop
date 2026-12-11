import type { Review, ReviewSummary } from "@/lib/reviews";
import { ReviewForm, Stars } from "./review-form";

const firstShown = 6;
const reviewDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function ReviewItem({ review }: { review: Review }) {
  return (
    <li className="review">
      <Stars value={review.rating} label={`${review.rating} out of 5 stars`} />
      {review.title && <h3>{review.title}</h3>}
      <p>{review.body}</p>
      <p className="review-by">{review.author} · <time dateTime={review.created_at}>{reviewDate.format(new Date(review.created_at))}</time></p>
    </li>
  );
}

/** `reviews` is null when reviews are off or could not load; `open` says whether new ones can be written. */
export function ProductReviews({ slug, name, reviews, summary, open }: { slug: string; name: string; reviews: Review[] | null; summary: ReviewSummary; open: boolean }) {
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
