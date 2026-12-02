import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Scrummy Cookie Co. | A little bite of happiness", template: "%s | Scrummy Cookie Co." },
  description: "Scrummy Cookie Co. — a little bite of happiness. Discover our artisan cookie collection.",
  applicationName: "Scrummy Cookie Co.",
};

export const viewport: Viewport = { themeColor: "#fbf7ef", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
