import type { Metadata } from "next";
import { Fraunces, Noto_Sans_SC, Noto_Serif_SC, Nunito, ZCOOL_KuaiLe } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const noto = Noto_Sans_SC({
  variable: "--font-noto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const kuaiLe = ZCOOL_KuaiLe({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
});

const serifSc = Noto_Serif_SC({
  variable: "--font-serif-sc",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "LMY搬家啦！",
  description: "一封需要专属钥匙才能拆开的派对邀请函。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <meta property="og:title" content="LMY搬家啦！" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className={`${nunito.variable} ${noto.variable} ${kuaiLe.variable} ${fraunces.variable} ${serifSc.variable}`}>
        {children}
      </body>
    </html>
  );
}
