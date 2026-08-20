import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brand Archetype Finder",
  description:
    "Answer seven honest questions and discover your real brand archetype triangle.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
