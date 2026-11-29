import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Sahyog Vikas Foundation | Empowering Communities for a Better Tomorrow",
    template: "%s | Sahyog Vikas Foundation",
  },
  description:
    "Sahyog Vikas Foundation is a non-profit established in 2011, working on education, health, water conservation, environment, infrastructure and community development across Gujarat and four other states.",
  icons: { icon: "/images/org/brand/logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#00703a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
