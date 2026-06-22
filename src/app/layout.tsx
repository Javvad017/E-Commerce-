import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Providers from "@/components/providers/Providers";

export const metadata: Metadata = {
  title: {
    template: "%s | Shoppe",
    default: "Shoppe — India's Premier Clothing Destination",
  },
  description:
    "Shop the latest trends in men's, women's, and kids' clothing at Shoppe. Free shipping on orders above ₹499. Easy returns. 100,000+ products.",
  keywords: [
    "fashion", "clothing", "men fashion", "women fashion", "kids clothing",
    "online shopping India", "dresses", "shirts", "jeans", "kurta",
  ],
  authors: [{ name: "Shoppe" }],
  creator: "Shoppe",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "Shoppe",
    title: "Shoppe — India's Premier Clothing Destination",
    description: "Shop the latest trends in men's, women's, and kids' clothing.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shoppe",
    description: "Shop the latest trends in men's, women's, and kids' clothing.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FF3F6C" />
      </head>
      <body className="flex flex-col min-h-screen">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
