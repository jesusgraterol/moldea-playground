import Link from "next/link";
import type { ReactNode } from "react";
import "./styles.css";

export const metadata = {
  title: { default: "Implementation Desk", template: "%s · Implementation Desk" },
  description: "Customer onboarding, launch readiness, and customer handoffs.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>
    <a className="skip" href="#content">Skip to content</a>
    <header className="topbar"><div className="shell topbar-inner">
      <Link href="/" className="brand"><span aria-hidden="true">ID</span>Implementation Desk</Link>
      <nav aria-label="Workspace"><Link href="/">Launch queue</Link><Link href="/workload">Workload</Link><Link href="/delivery">Delivery</Link><Link href="/history">History</Link></nav>
    </div></header>
    <main className="shell content" id="content">{children}</main>
  </body></html>;
}
