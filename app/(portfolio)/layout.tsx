import SiteHeader from "@/components/SiteHeader";

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell page-shell">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main-content">{children}</main>
    </div>
  );
}
