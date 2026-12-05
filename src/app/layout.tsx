import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import { EVENT_BRANDING } from "@/data/event";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${EVENT_BRANDING.fullTitle} | ${EVENT_BRANDING.institution}`,
    template: `%s | ${EVENT_BRANDING.fullTitle}`,
  },
  description:
    "Official information and guidelines portal for THIRAN 2027 – CLOUDATHON, organized by the Department of IT & CSBS at Sri Eshwar College of Engineering, Coimbatore, Tamil Nadu, India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-canvas font-sans text-ink antialiased selection:bg-royal/20 selection:text-ink">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ScrollToTop />
      </body>
    </html>
  );
}
