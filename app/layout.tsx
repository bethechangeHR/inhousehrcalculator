import type { Metadata } from "next";
import "./globals.css";
import { PixelBootstrap } from "@/components/PixelBootstrap";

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
        <PixelBootstrap />
        {children}
      </body>
    </html>
  );
}
