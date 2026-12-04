import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-access";
import { adminDate, adminMoney, getOrder, orderStatuses } from "@/lib/admin-orders";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { stripeKey } = await requireAdmin();
  const { id } = await params;
  const result = await getOrder(stripeKey, id).then((order) => ({ order, error: false })).catch(() => ({ order: null, error: true }));
  if (result.error) return <div className="desk-card desk-empty"><h1>Order details could not load.</h1><p>Check the Stripe connection and reload.</p><Link className="button button-primary" href="/admin">Back to orders</Link></div>;
  if (!result.order) notFound();
  const order = result.order;

  return (
    <>
      <Link className="desk-back" href="/admin">Back to orders</Link>
      <div className="desk-title">
        <div><h1>Order {id.startsWith("PD-") ? id : id.slice(-9)}</h1><p>{adminDate.format(order.date)} · {stripeKey ? "Stripe Checkout" : "Demo order"}</p></div>
        <span className="desk-status" data-payment={order.status}>{orderStatuses[order.status]}</span>
      </div>
      <div className="desk-analytics">
        <section className="desk-card desk-orders">
          <h2>Items</h2>
          <div className="desk-table-wrap"><table>
            <thead><tr><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">Total</th></tr></thead>
            <tbody>{order.items.map((item) => <tr key={item.id}><th scope="row">{item.name}</th><td>{item.quantity}</td><td>{adminMoney(item.total, item.currency)}</td></tr>)}</tbody>
          </table></div>
        </section>
        <section className="desk-card desk-revenue">
          <h2>Order summary</h2>
          <dl>
            <div><dt>Order total</dt><dd>{adminMoney(order.total, order.currency)} {order.currency}</dd></div>
            <div><dt>Ship to</dt><dd>{order.country ?? "—"}</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
