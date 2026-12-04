import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3, PackageCheck } from "lucide-react";
import { requireAdmin } from "@/lib/admin-access";
import { adminDate, adminMoney, getOrderMetrics, getOrders, orderStatuses, reportStart, type OrderStatus } from "@/lib/admin-orders";
import { signOut } from "./actions";

type Query = { days?: string; status?: string; page?: string };
const periods = ["7", "30", "90"];
const pageSize = 10;

function url(days: string, status: string, page = 1) {
  const query = new URLSearchParams({ days });
  if (status !== "all") query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/admin?${query}`;
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { stripeKey, credential } = await requireAdmin();
  const query = await searchParams;
  const days = periods.includes(query.days ?? "") ? query.days! : "30";
  const status = query.status && Object.hasOwn(orderStatuses, query.status) ? query.status as OrderStatus : "all";
  const start = reportStart(Number(days));
  const result = await getOrders(stripeKey, start).catch(() => null);

  const header = (
    <>
      <div className="desk-title">
        <div><h1>Orders</h1><p>Completed checkouts, payment status, and sales by currency.</p></div>
        {credential && <form action={signOut}><button className="button button-outline" type="submit">Sign out</button></form>}
      </div>
      <p className="desk-mode">
        {stripeKey.startsWith("rk_live_") ? "Stripe live orders" : stripeKey ? "Stripe sandbox orders" : "Demo data. These example orders did not come from checkout."}
      </p>
    </>
  );
  if (!result) {
    return <>{header}<div className="desk-card desk-empty"><h2>Orders could not load</h2><p>Check the Stripe connection and try again.</p><Link className="button button-primary" href={url(days, status)}>Try again</Link></div></>;
  }

  const { orders, incomplete } = result;
  const metrics = getOrderMetrics(orders, start, Number(days));
  const filtered = status === "all" ? orders : orders.filter((order) => order.status === status);
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(maxPage, Math.max(1, Number.parseInt(query.page ?? "", 10) || 1));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const largest = Math.max(1, ...metrics.activity.map(({ count }) => count));
  const stats = [
    { label: "Total orders", value: orders.length, Icon: PackageCheck },
    { label: "Paid orders", value: metrics.paid, Icon: CheckCircle2 },
    { label: "Awaiting payment", value: metrics.pending, Icon: Clock3 },
  ];

  return (
    <>
      {header}
      <nav className="desk-filters" aria-label="Order report period">{periods.map((period) => <Link className="chip" key={period} href={url(period, status)} aria-current={days === period ? "page" : undefined}>Last {period} days</Link>)}</nav>
      {incomplete && <p className="desk-mode">This report is partial. Choose a shorter period to see a complete count.</p>}
      <section className="desk-stats" aria-label="Order totals">
        {stats.map(({ label, value, Icon }) => <div className="desk-card desk-stat" key={label}><span>{label}</span><Icon size={20} aria-hidden="true" /><strong>{value}</strong></div>)}
      </section>
      <div className="desk-analytics">
        <section className="desk-card desk-activity">
          <h2>Order activity</h2>
          <p className="desk-muted">Completed checkouts by date, UTC</p>
          <ul className="desk-bars">
            {metrics.activity.map(({ from, end, count }) => <li key={from}>
              <strong>{count}</strong>
              <span className="desk-bar" style={{ "--bar-level": `${count / largest * 100}%` } as CSSProperties} aria-hidden="true" />
              <span title={`${adminDate.format(from)} to ${adminDate.format(end - 1)}`}>{adminDate.format(from)}</span>
            </li>)}
          </ul>
        </section>
        <section className="desk-card desk-revenue">
          <h2>Gross paid sales</h2>
          <p className="desk-muted">Paid totals before refunds, grouped by currency</p>
          {metrics.totals.size ? <dl>{[...metrics.totals].map(([currency, amount]) => <div key={currency}><dt>{currency}</dt><dd>{adminMoney(amount, currency)}</dd></div>)}</dl> : <p className="desk-empty">No paid orders in this period.</p>}
        </section>
      </div>
      <section className="desk-card desk-orders">
        <div className="desk-orders-heading"><div><h2>Order list</h2><p className="desk-muted">{filtered.length} {filtered.length === 1 ? "order" : "orders"}</p></div>
          <nav className="desk-filters" aria-label="Filter by payment status">
            {[["all", "All"], ["paid", "Paid"], ["pending", "Awaiting payment"], ["noPayment", "No payment required"]].map(([key, label]) => <Link className="chip" key={key} href={url(days, key)} aria-current={status === key ? "page" : undefined}>{label}</Link>)}
          </nav>
        </div>
        {visible.length ? <div className="desk-table-wrap"><table>
          <thead><tr><th scope="col">Order</th><th scope="col" className="desk-date">Date</th><th scope="col">Payment</th><th scope="col" className="desk-market">Ship to</th><th scope="col">Total</th></tr></thead>
          <tbody>{visible.map((order) => <tr key={order.id}>
            <th scope="row"><Link href={`/admin/orders/${order.id}`} className="desk-order-link">{order.id.startsWith("PD-") ? order.id : order.id.slice(-9)} <ArrowUpRight size={13} aria-hidden="true" /></Link><small className="desk-date-compact">{adminDate.format(order.date)}</small></th>
            <td className="desk-date">{adminDate.format(order.date)}</td>
            <td><span className="desk-status" data-payment={order.status}>{orderStatuses[order.status]}</span></td>
            <td className="desk-market">{order.country ?? "—"}</td>
            <td className="desk-total">{adminMoney(order.total, order.currency)}<small>{order.currency}</small></td>
          </tr>)}</tbody>
        </table></div> : <p className="desk-empty">No orders match these filters.</p>}
        {maxPage > 1 && <nav className="desk-pagination" aria-label="Order pages">
          {page > 1 && <Link className="chip" href={url(days, status, page - 1)}>Previous</Link>}
          <span>Page {page} of {maxPage}</span>
          {page < maxPage && <Link className="chip" href={url(days, status, page + 1)}>Next</Link>}
        </nav>}
      </section>
    </>
  );
}
