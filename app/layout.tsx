import type { Metadata } from "next";
import Link from "next/link";
import { Playfair_Display, DM_Sans, Space_Mono } from "next/font/google";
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
  title: "Two by Trail — Plan the Destination That Matches Your Vibe",
  description:
    "Verified offbeat travel guides, smart trip planning, and vibe-matched travel crews for independent explorers.",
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
      <body className={`${dmSans.className} antialiased min-h-screen flex flex-col`}>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-500">
          <span>
            &copy; <CopyrightYear /> Two by Trail
          </span>
          <span className="mx-2">&middot;</span>
          <Link href="/privacy" className="hover:text-neutral-900">
            Privacy
          </Link>
          <span className="mx-2">&middot;</span>
          <Link href="/terms" className="hover:text-neutral-900">
            Terms
          </Link>
        </footer>
      </body>
    </html>
  );
}