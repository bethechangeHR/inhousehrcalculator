import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "In-House HR Cost Calculator | Be the Change HR",
  description:
    "See the true, fully-loaded annual cost of hiring one in-house HR person, and what a boutique HR team covers that one hire cannot.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-btc-white text-btc-gray antialiased">
        {children}
      </body>
    </html>
  );
}
