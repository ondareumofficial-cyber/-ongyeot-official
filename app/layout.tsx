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

const SITE_TITLE = "온곁그룹 ONGYEOT GROUP";
const SHARE_IMAGE_URL = "https://www.ongyeot.kr/og.png";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ongyeot.kr"),
  title: SITE_TITLE,
  description: SLOGAN,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SLOGAN,
    siteName: "온곁그룹",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: SHARE_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SLOGAN,
    images: [SHARE_IMAGE_URL],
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
      <head>
        <meta property="og:url" content="https://www.ongyeot.kr/" />
      </head>
      <body>
        <Script src="/tab-init.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
