import type { Metadata } from "next";
import "./globals.css";
import { portfolioContent as profile } from "./portfolio-content";
import Header from "./components/header";
import Footer from "./components/footer";
import PortfolioChat from "./components/portfolio-chat";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: profile.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      {/* Browser integrations can add classes to body before React hydrates. */}
      <body suppressHydrationWarning>
        <div className="portfolio">
          <Header />
          {children}
          <Footer />
        </div>
        <PortfolioChat />
      </body>
    </html>
  );
}
