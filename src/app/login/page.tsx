import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <>
      <section className="login-shell">
        <div className="login-showcase">
          <div className="eyebrow">Reviewer-ready demo</div>
          <h2>Walk into a smart student marketplace, not a plain store clone.</h2>
          <p>
            CampusCart demonstrates PostgreSQL relationships, JWT auth, transactions, seed data, recommendations, and real e-commerce screens.
          </p>
          <div className="feature-strip">
            <div className="feature-tile">
              <strong>Budget matching</strong>
              <p>Listings are filtered by student budget, category, and nearby pickup points.</p>
            </div>
            <div className="feature-tile">
              <strong>Order workflow</strong>
              <p>Cart checkout reduces listing quantity and records payment state.</p>
            </div>
            <div className="feature-tile">
              <strong>Admin polish</strong>
              <p>Seller management, fake listing flags, and clean analytics views.</p>
            </div>
          </div>
        </div>
        <LoginForm />
      </section>
    </>
  );
}
