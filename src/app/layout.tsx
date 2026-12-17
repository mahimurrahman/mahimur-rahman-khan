import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#EDEDED",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://mahimurrahman.me"),
  title: "Mahimur Rahman Khan",
  description:
    "Mahimur Rahman Khan is a Bangladeshi AI engineer and Mathematics student studying Stanford CS329Z and building autonomous agent systems.",
  authors: [{ name: "Mahimur Rahman Khan" }],
  robots: "index,follow",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Mahimur Rahman Khan",
    url: "https://mahimurrahman.me",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 628, alt: "Mahimur Rahman Khan" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@MAHIMURRAHMAN01",
    creator: "@MAHIMURRAHMAN01",
  },
  appleWebApp: {
    capable: true,
    title: "Mahimur Rahman Khan",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`light ${inter.variable} ${jetbrainsMono.variable}`}
      style={{ colorScheme: "light" }}
    >
      <body>{children}</body>
    </html>
  );
}
