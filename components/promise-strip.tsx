import { RefreshCw, ShieldCheck, Tag, Truck } from "lucide-react";

const promises = [
  [Tag, "30% lower prices", "vs the brand's US retail"],
  [Truck, "Worldwide shipping", "Delivery estimate at checkout"],
  [ShieldCheck, "100% authentic", "Genuine brand products only"],
  [RefreshCw, "Easy returns", "See our returns page"],
] as const;

/** The four store promises on one white card (/about and /saved). */
export function PromiseStrip() {
  return (
    <ul className="about-promises" role="list">
      {promises.map(([Icon, title, line]) => (
        <li key={title}><Icon size={30} strokeWidth={1.5} aria-hidden="true" /><span><strong>{title}</strong>{line}</span></li>
      ))}
    </ul>
  );
}
