import type { Metadata } from "next";
import Link from "next/link";
import "./styles.css";

export const metadata: Metadata = {
  title: { default: "Feedback Inbox", template: "%s · Feedback Inbox" },
  description: "Customer feedback and product planning for your workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <div className="shell">
          <aside className="app-nav">
            <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">F</span> Feedback Inbox</Link>
            <nav aria-label="Workspace">
              <Link href="/inbox">Inbox</Link>
              <Link href="/ideas">Ideas</Link>
              <Link href="/digest">Digest</Link>
              <Link href="/roadmap">Roadmap</Link>
              <Link href="/archive">Archive</Link>
            </nav>
          </aside>
          <main id="content" className="workspace">{children}</main>
        </div>
      </body>
    </html>
  );
}
