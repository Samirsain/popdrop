"use client";

import { useRouter } from "next/navigation";
import { LoaderCircle, Star } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { submitReview } from "@/app/(storefront)/products/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const words = ["Poor", "Fair", "Good", "Very good", "Excellent"];

/** Five stars filled to `value` out of 5, partial stars included. */
export function Stars({ value, label }: { value: number; label?: string }) {
  return <span className="stars" role="img" aria-label={label ?? `Rated ${value} out of 5`} style={{ "--fill": `${(value / 5) * 100}%` } as CSSProperties} />;
}

export function ReviewForm({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"closed" | "open" | "sending" | "done">("closed");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState("");
  const shown = hover || rating;

  // The button that opened the form, and later the form itself, disappear, so focus moves to what replaced them.
  useEffect(() => {
    if (state === "open") form.current?.querySelector("input")?.focus();
    if (state === "done") thanks.current?.focus();
  }, [state]);

  if (state === "done") return <p className="review-thanks" role="status" tabIndex={-1} ref={thanks}>Thanks, your review is live.</p>;
  if (state === "closed") return <Button type="button" variant="outline" onClick={() => setState("open")}>Write a review</Button>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");
    setError("");
    try {
      const result = await submitReview(slug, { rating, author: data.get("author"), title: data.get("title"), body: data.get("body") }, data.get("website"));
      if ("error" in result) {
        setError(result.error);
        setState("open");
      } else {
        setState("done");
        router.refresh();
      }
    } catch {
      setError("We couldn’t save your review. Try again in a moment.");
      setState("open");
    }
  }

  return (
    <form className="review-form" ref={form} onSubmit={submit} aria-label={`Review the ${name}`}>
      <fieldset className="star-input" disabled={state === "sending"}>
        <legend>Your rating</legend>
        <div onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} onMouseEnter={() => setHover(star)}>
              <input className="sr-only" type="radio" name="rating" value={star} required checked={rating === star} onChange={() => setRating(star)} />
              <Star size={28} strokeWidth={1.6} aria-hidden="true" data-on={star <= shown} />
              <span className="sr-only">{star} {star === 1 ? "star" : "stars"}, {words[star - 1]}</span>
            </label>
          ))}
          <span className="star-word" aria-hidden="true">{words[shown - 1]}</span>
        </div>
      </fieldset>
      <fieldset className="review-fields" disabled={state === "sending"}>
        <label className="review-field" htmlFor="review-author"><span>Your name</span>
          <Input id="review-author" name="author" autoComplete="given-name" required minLength={2} maxLength={40} />
        </label>
        <label className="review-field" htmlFor="review-title"><span>Title (optional)</span>
          <Input id="review-title" name="title" maxLength={80} placeholder="Sum it up in a few words" />
        </label>
        <label className="review-field" htmlFor="review-body"><span>Your review</span>
          <textarea id="review-body" name="body" required minLength={10} maxLength={1000} rows={5} placeholder="Fit, feel, quality, how it wears" />
        </label>
        {/* People never see this field; bots that fill every input give themselves away. */}
        <div className="review-trap" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </fieldset>
      {error && <p className="field-error" role="alert">{error}</p>}
      <p className="review-note">Your name, stars and review appear publicly on this page. Links aren’t allowed.</p>
      <div className="review-actions">
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? <><LoaderCircle className="review-spinner" size={18} aria-hidden="true" /> Posting…</> : "Post review"}
        </Button>
        <button type="button" className="text-button" onClick={() => { setState("closed"); setError(""); }} disabled={state === "sending"}>Cancel</button>
      </div>
    </form>
  );
}
