import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StunedCorp | Digital Business Solutions",
  description:
    "Independent digital studio for web development, business solutions, and automation.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
