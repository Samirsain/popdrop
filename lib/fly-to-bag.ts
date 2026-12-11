/**
 * Flies a round product photo from the Add button along an arc into the header bag.
 * Resolves at once when motion is reduced, there is no button, or the bag is not on screen.
 */
export function flyToBag(from: Element | null | undefined, src: string): Promise<void> {
  const bag = document.querySelector(".bag-button");
  if (!from || !bag || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const start = from.getBoundingClientRect();
  const end = bag.getBoundingClientRect();
  if (!end.width || end.bottom <= 0 || end.top >= innerHeight) return Promise.resolve();

  const size = 64;
  const [x, y] = [start.left + start.width / 2, start.top + start.height / 2];
  const [dx, dy] = [end.left + end.width / 2 - x, end.top + end.height / 2 - y];
  const photo = document.createElement("img");
  photo.src = src;
  photo.alt = "";
  Object.assign(photo.style, {
    position: "fixed", left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px`,
    objectFit: "cover", borderRadius: "50%", border: "3px solid #F26A1F", background: "#FFFFFF",
    boxShadow: "0 10px 24px rgb(28 26 23 / 0.25)", zIndex: "2147483647", pointerEvents: "none",
  });
  document.body.append(photo);
  const flight = photo.animate([
    { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
    { transform: `translate(${dx * 0.3}px, ${dy * 0.3 - 90}px) scale(1.1)`, opacity: 1, offset: 0.3 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.8 },
  ], { duration: 700, easing: "cubic-bezier(0.55, 0, 0.25, 1)" });
  return flight.finished.then(() => photo.remove(), () => photo.remove());
}
