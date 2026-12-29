import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import { SLOGAN } from "@/lib/constants";
import "./globals.css";

const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Pretendard-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Pretendard-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-pretendard",
  display: "swap",
});

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ongyeot.kr"),
  title: "온곁그룹 ONGYEOT GROUP",
  description: SLOGAN,
  alternates: {
    canonical: "/",
  },
  verification: {
    google: [
      "akl8eeBxhS_BBnuTCQY4aPAxFplmjVA37mUj8jOGv7o",
      "oLm_9gww5EdCIt7QXk5cJi9YHf7FvCfMkMnzSjAPJvU",
    ],
    other: {
      "naver-site-verification": "116d65dee82ee35b3c454b4ea8b27c439fb08eb3",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#111827",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Script src="/tab-init.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
