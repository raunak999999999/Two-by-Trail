import type { Metadata } from "next";
import Link from "next/link";
import { Playfair_Display, DM_Sans, Space_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import CopyrightYear from "@/components/CopyrightYear";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-space-mono",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://two-by-trail.vercel.app"),
  title: {
    default: "Two by Trail — Plan the Destination That Matches Your Vibe",
    template: "%s | Two by Trail",
  },
  description:
    "Verified offbeat travel guides, smart trip planning, and vibe-matched travel crews for independent explorers.",
  openGraph: {
    title: "Two by Trail — Plan the Destination That Matches Your Vibe",
    description:
      "Daily offbeat field dispatches, verified travel guides, and vibe-matched crews for independent explorers.",
    url: "https://two-by-trail.vercel.app",
    siteName: "Two by Trail",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Two by Trail — Plan the Destination That Matches Your Vibe",
    description:
      "Daily offbeat field dispatches, verified travel guides, and vibe-matched crews for independent explorers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} ${spaceMono.variable}`}
    >
      <body
        className={`${dmSans.className} antialiased min-h-screen flex flex-col bg-[#141716] text-[#F5F0E6]`}
      >
        <div className="flex-1">{children}</div>
        <footer className="relative z-10 w-full bg-[#141716] border-t border-[#C9A24D]/15 py-5 text-center text-xs text-[#F5F0E6]/60">
          <span>
            &copy; <CopyrightYear /> Two by Trail
          </span>
          <span className="mx-2 opacity-50">&middot;</span>
          <Link href="/privacy" className="hover:text-[#C9A24D] transition">
            Privacy
          </Link>
          <span className="mx-2 opacity-50">&middot;</span>
          <Link href="/terms" className="hover:text-[#C9A24D] transition">
            Terms
          </Link>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}