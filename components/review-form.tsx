"use client";

import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle, Star, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { attachReviewMedia, submitReview } from "@/app/(storefront)/products/[slug]/actions";
import { checkMedia, mediaAccept, mediaTypes } from "@/lib/reviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const words = ["Poor", "Fair", "Good", "Very good", "Excellent"];

/** Sends one file to its signed upload link, the way supabase-js does, without shipping supabase-js to the browser. */
async function upload(link: string, file: File) {
  const body = new FormData();
  body.append("cacheControl", "31536000");
  body.append("", file);
  try {
    return (await fetch(link, { method: "PUT", headers: { "x-upsert": "false" }, body })).ok;
  } catch {
    return false;
  }
}

/** Five stars filled to `value` out of 5, partial stars included. */
export function Stars({ value, label }: { value: number; label?: string }) {
  return <span className="stars" role="img" aria-label={label ?? `Rated ${value} out of 5`} style={{ "--fill": `${(value / 5) * 100}%` } as CSSProperties} />;
}

export function ReviewForm({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"closed" | "open" | "sending" | "done">("closed");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [thanksNote, setThanksNote] = useState("");
  // Local previews of the chosen files, released when the choice changes or the form goes.
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState("");
  const shown = hover || rating;

  // The button that opened the form, and later the form itself, disappear, so focus moves to what replaced them.
  useEffect(() => {
    if (state === "open") form.current?.querySelector("input")?.focus();
    if (state === "done") thanks.current?.focus();
  }, [state]);

  if (state === "done") return <p className="review-thanks" role="status" tabIndex={-1} ref={thanks}>Thanks, your review is live.{thanksNote && <> {thanksNote}</>}</p>;
  if (state === "closed") return <Button type="button" variant="outline" onClick={() => setState("open")}>Write a review</Button>;

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const next = [...files, ...Array.from(event.target.files ?? [])];
    event.target.value = "";
    const checked = checkMedia(next.map(({ type, size }) => ({ type, size })));
    if ("error" in checked) setError(checked.error);
    else {
      setError("");
      setFiles(next);
    }
  }

  /** Uploads each file to its link, then asks the server to attach what arrived. Returns a note when something didn't. */
  async function sendMedia({ id, token, links }: { id: string; token: string; links: string[] }) {
    let failed = 0;
    for (const [index, link] of links.entries()) {
      setProgress(`Uploading ${index + 1} of ${links.length}…`);
      if (!(await upload(link, files[index]))) failed++;
    }
    setProgress("Adding them to your review…");
    const attached = await attachReviewMedia(id, token).catch(() => ({ error: "" }));
    if ("error" in attached) return "Its photos and videos couldn’t be added.";
    return failed ? `${failed} of ${links.length} ${links.length === 1 ? "file" : "files"} didn’t upload.` : "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");
    setError("");
    try {
      const result = await submitReview(slug, { rating, author: data.get("author"), title: data.get("title"), body: data.get("body") }, data.get("website"),
        files.map(({ type, size }) => ({ type, size })));
      if ("error" in result) {
        setError(result.error);
        setState("open");
      } else {
        setThanksNote(result.media ? await sendMedia(result.media) : result.mediaError ?? "");
        setProgress("");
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
        <div className="review-field review-media-field">
          <span id="review-media-label">Photos and video (optional)</span>
          <input id="review-files" className="review-upload-input sr-only" type="file" accept={mediaAccept} multiple onChange={addFiles} aria-labelledby="review-media-label review-media-help" />
          <label className="review-upload" htmlFor="review-files">
            <ImagePlus size={20} strokeWidth={1.6} aria-hidden="true" />
            <span>Add photos or a video</span>
            <small id="review-media-help">Up to 4 photos (JPG, PNG, WebP, 8 MB each) and 1 video (MP4, WebM, MOV, 50 MB)</small>
          </label>
          {files.length > 0 && (
            <ul className="review-previews" role="list" aria-label="Chosen photos and videos">
              {files.map((file, index) => (
                <li key={previews[index]}>
                  {mediaTypes[file.type]?.kind === "video"
                    ? <video src={previews[index]} muted playsInline preload="metadata" aria-hidden="true" />
                    // eslint-disable-next-line @next/next/no-img-element -- a local blob preview; next/image can't optimise it
                    : <img src={previews[index]} alt="" />}
                  <button type="button" onClick={() => setFiles(files.filter((_, at) => at !== index))} aria-label={`Remove ${file.name}`}>
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* People never see this field; bots that fill every input give themselves away. */}
        <div className="review-trap" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </fieldset>
      {error && <p className="field-error" role="alert">{error}</p>}
      <p className="review-note">Your name, stars, review, photos and video appear publicly on this page. Links aren’t allowed.</p>
      <div className="review-actions">
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? <><LoaderCircle className="review-spinner" size={18} aria-hidden="true" /> {progress || "Posting…"}</> : "Post review"}
        </Button>
        <button type="button" className="text-button" onClick={() => { setState("closed"); setError(""); setFiles([]); }} disabled={state === "sending"}>Cancel</button>
      </div>
    </form>
  );
}
