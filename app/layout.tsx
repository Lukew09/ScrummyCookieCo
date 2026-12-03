import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart-provider";
import { SupportChat } from "@/components/support-chat";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Scrummy Cookie Co. | A little bite of happiness", template: "%s | Scrummy Cookie Co." },
  description: "Freshly Baked, Always Scrummy. Discover the Scrummy Cookie Co. cookie collection.",
  applicationName: "Scrummy Cookie Co.",
};

export const viewport: Viewport = { themeColor: "#F8E9E7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body><CartProvider>{children}<SupportChat /></CartProvider></body>
    </html>
  );
}
