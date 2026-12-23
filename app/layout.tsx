import type { Metadata } from "next";
import "./globals.css";
import PortfolioChat from "./portfolio-chat";

export const metadata: Metadata = {
  title: "David’s Portfolio | Coming Soon",
  description: "A home for David’s projects, currently in progress.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      {/* Browser integrations can add classes to body before React hydrates. */}
      <body suppressHydrationWarning>
        {children}
        <PortfolioChat />
      </body>
    </html>
  );
}
