import type { Metadata } from "next";
import "./globals.css";
import { MarketplaceProvider } from "@/lib/services/marketplace-context";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";

export const metadata: Metadata = {
  title: "Civora Vendor Marketplace | Construction Materials & Suppliers",
  description:
    "Discover construction materials, equipment and services, compare nearby vendors and request quotations through Civora Vendor Marketplace.",
  openGraph: {
    title: "Civora Vendor Marketplace | Construction Materials & Suppliers",
    description:
      "Discover construction materials, equipment and services, compare nearby vendors and request quotations through Civora Vendor Marketplace.",
  },
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-slate-50 overflow-x-hidden" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-slate-50 text-[#001237] antialiased overflow-x-hidden" suppressHydrationWarning>
        <MarketplaceProvider>
          <MarketplaceShell>{children}</MarketplaceShell>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
