"use client";

import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { Component, useState, type ReactNode } from "react";

gsap.registerPlugin(Flip);

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const cards = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>(".card[data-flip-id]")];
const onScreen = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

const layout = (root: ParentNode) => Flip.getState(cards(root).filter(onScreen));

/** Cards that were on screen and still are glide to their new place; the others now on screen rise in. */
function glide(root: ParentNode, before: Flip.FlipState) {
  const now = cards(root).filter(onScreen);
  const staying = now.filter((card) => before.targets.includes(card));
  const arriving = now.filter((card) => !before.targets.includes(card));
  if (staying.length) Flip.from(before, { targets: staying, duration: 0.6, ease: "expo.inOut", scale: true, simple: true, onComplete: () => gsap.set(staying, { clearProps: "transform,width,height" }) });
  if (arriving.length) gsap.fromTo(arriving, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.04, overwrite: true, clearProps: "opacity,transform" });
}

/**
 * The product grid. Filters and sorts are links, so new cards arrive from the server: a class component, because only
 * getSnapshotBeforeUpdate sees the old layout before React changes it.
 */
export class FlipGrid extends Component<{ children: ReactNode; order: string }> {
  private root: HTMLDivElement | null = null;

  getSnapshotBeforeUpdate(previous: { order: string }) {
    if (previous.order === this.props.order || !this.root || still()) return null;
    return layout(this.root);
  }

  componentDidUpdate(_props: unknown, _state: unknown, before: Flip.FlipState | null) {
    if (before && this.root) glide(this.root, before);
  }

  render() {
    return <div className="card-grid" ref={(node) => { this.root = node; }}>{this.props.children}</div>;
  }
}

/** Two large tiles a row or four small ones (tablets up; phones always show two). */
export function GridDensity() {
  const [columns, setColumns] = useState(4);
  function choose(next: number) {
    const grid = document.querySelector<HTMLElement>(".catalog .card-grid");
    const catalog = grid?.closest<HTMLElement>(".catalog");
    setColumns(next);
    if (!grid || !catalog || next === columns) return;
    const before = still() ? null : layout(grid);
    catalog.dataset.cols = String(next);
    if (before) glide(grid, before);
  }
  return (
    <div className="grid-density" role="group" aria-label="Grid size">
      {[2, 4].map((count) => (
        <button key={count} type="button" aria-pressed={columns === count} aria-label={count === 2 ? "Large tiles" : "Small tiles"} onClick={() => choose(count)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            {count === 2 ? <path d="M3 4h8v16H3zM13 4h8v16h-8z" /> : <path d="M2 4h4v16H2zM7.3 4h4v16h-4zM12.6 4h4v16h-4zM18 4h4v16h-4z" />}
          </svg>
        </button>
      ))}
    </div>
  );
}
