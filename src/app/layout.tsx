import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LKC Alumni | Lyallpur Khalsa College",
    template: "%s | LKC Alumni",
  },
  description:
    "A home for the people, memories, and stories that connect Lyallpur Khalsa College alumni.",
  icons: { icon: "/lkc-logo.png", apple: "/lkc-logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
