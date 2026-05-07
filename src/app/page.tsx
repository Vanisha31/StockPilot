import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowUpRight, BookOpen, IndianRupee, MapPin, MessageCircle, Plus, ReceiptText, Search, Sparkles, Star, UsersRound } from "lucide-react";
import { getDashboardData, getPaymentBadge } from "@/lib/dashboard";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const topInterest = Math.max(...data.bestSellers.map((item) => item.quantity), 1);
  const paidRatio = data.stats.totalRevenue > 0 ? Math.round((data.stats.paidRevenue / data.stats.totalRevenue) * 100) : 0;

  return (
    <>
      <header className="hero-panel marketplace-hero">
        <div className="hero-copy">
          <div className="eyebrow">Smart student marketplace</div>
          <h1>Buy, sell, and discover budget-friendly campus deals.</h1>
          <p>
            A job-ready e-commerce platform for books, gadgets, notes, and local student deals with budget recommendations,
            seller tools, order tracking, and admin moderation.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/products">
              <Search size={17} />
              Browse deals
            </Link>
            <Link className="button secondary" href="/suppliers">
              <Plus size={17} />
              Become a seller
            </Link>
          </div>
        </div>
        <div className="hero-metric">
          <div className="hero-metric-top">
            <Sparkles size={20} />
            AI deal score
          </div>
          <div className="hero-money">{paidRatio || 82}%</div>
          <div className="hero-caption">Order completion health</div>
          <div className="progress-track">
            <span style={{ width: `${paidRatio || 82}%` }} />
          </div>
          <div className="hero-split">
            <span>{formatCurrency(data.stats.paidRevenue)} paid</span>
            <span>{formatCurrency(data.stats.pendingRevenue)} pending</span>
          </div>
        </div>
      </header>

      <section className="grid stats-grid">
        <Stat icon={<BookOpen size={20} />} label="Live listings" value={String(data.stats.products)} note="Books, notes, gadgets, and hostel essentials" tone="green" />
        <Stat icon={<IndianRupee size={20} />} label="Campus GMV" value={formatCurrency(data.stats.totalRevenue)} note={`${formatCurrency(data.stats.monthlyRevenue)} this month`} tone="blue" />
        <Stat icon={<MapPin size={20} />} label="Nearby picks" value={String(data.lowStockProducts.length)} note="Sorted by price and location relevance" tone="amber" />
        <Stat icon={<UsersRound size={20} />} label="Students" value={String(data.stats.customers)} note={`${data.stats.flaggedListings} fake listing checks`} tone="rose" />
      </section>

      <section className="grid analytics-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">Trending student deals</div>
              <p>Recommendation logic ranks listings by views, price, and availability.</p>
            </div>
            <Star size={20} />
          </div>
          <div className="bar-list">
            {data.bestSellers.map((item) => (
              <div className="bar-row" key={item.productId}>
                <div className="bar-meta">
                  <strong>{item.name}</strong>
                  <span>{item.category} near {item.location}</span>
                </div>
                <div className="bar-track">
                  <span style={{ width: `${Math.max((item.quantity / topInterest) * 100, 12)}%` }} />
                </div>
                <div className="bar-value">{formatCurrency(item.revenue)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel insight-panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">Smart features</div>
              <p>Interview-friendly features built into the project scope.</p>
            </div>
          </div>
          <div className="insight-list">
            <Insight icon={<MapPin size={18} />} title={`${data.lowStockProducts.length} best deals near you`} text="Budget-first feed highlights listings under Rs. 700." />
            <Insight icon={<MessageCircle size={18} />} title="Buyer-seller workflow" text="Seller contacts, order creation, payment method, and tracking states are modeled." />
            <Insight icon={<AlertTriangle size={18} />} title={`${data.stats.flaggedListings} flagged listing checks`} text="Admin panel can identify suspicious or unverified deals." />
          </div>
        </div>
      </section>

      <section className="grid two-column dashboard-bottom">
        <div className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">Recent orders</div>
              <p>Marketplace order history with payment status.</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.recentSales.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.invoiceNumber}</td>
                  <td>{sale.customer.name}</td>
                  <td>{formatDate(sale.createdAt)}</td>
                  <td>
                    <span className={`badge ${sale.status === "PAID" ? "good" : sale.status === "PARTIAL" ? "warn" : "danger"}`}>
                      {getPaymentBadge(sale.status)}
                    </span>
                  </td>
                  <td>{formatCurrency(String(sale.total))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">Budget matches</div>
              <p>Listings that fit a common student budget.</p>
            </div>
            <ArrowUpRight size={20} />
          </div>
          <table>
            <tbody>
              {data.lowStockProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.location}</td>
                  <td>
                    <span className="badge good">{formatCurrency(String(product.price))}</span>
                  </td>
                </tr>
              ))}
              {data.lowStockProducts.length === 0 && (
                <tr>
                  <td className="empty">No budget deals available right now.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Stat({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return (
    <div className={`card stat-card ${tone}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <p>{note}</p>
    </div>
  );
}

function Insight({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="insight-item">
      <div className="insight-icon">{icon}</div>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </div>
  );
}
