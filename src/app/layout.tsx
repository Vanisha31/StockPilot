import type { Metadata } from "next";
import { BookOpen, LayoutDashboard, LogIn, ReceiptText, Store, UserRoundCog, UsersRound } from "lucide-react";
import Link from "next/link";
import "./styles.css";

export const metadata: Metadata = {
  title: "Smart Student Marketplace",
  description: "Budget-first campus e-commerce project built with Next.js, PostgreSQL, Prisma, and JWT-ready auth"
};

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Marketplace", icon: Store },
  { href: "/sales", label: "Orders", icon: ReceiptText },
  { href: "/suppliers", label: "Sellers", icon: UsersRound },
  { href: "/customers", label: "Students", icon: UserRoundCog },
  { href: "/login", label: "Login", icon: LogIn }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <aside className="sidebar">
          <Link href="/" className="brand">
            <BookOpen size={28} />
            <span>CampusCart</span>
          </Link>
          <nav>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link href={item.href} key={item.href} className="nav-item">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="main-shell">{children}</main>
      </body>
    </html>
  );
}
