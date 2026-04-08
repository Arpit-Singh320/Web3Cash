import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web3Cash — Earn Real Cash from Web3 Projects",
  description:
    "Web3Cash is the performance marketing network for Web3 — complete quests for real USDC cashback. The CPI/CPA platform connecting projects to real users.",
  keywords: ["web3", "cashback", "crypto rewards", "dapp quests", "web3 marketing", "CPI", "CPA", "blockchain"],
  openGraph: {
    title: "Web3Cash — Earn Real Cash from Web3 Projects",
    description: "Complete quests, earn real crypto cashback. The CPI/CPA network for Web3.",
    url: "https://web3cash.io",
    siteName: "Web3Cash",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "Web3Cash Logo" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Web3Cash — Earn Real Cash from Web3",
    description: "Complete quests, earn real crypto cashback. The CPI/CPA network for Web3.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-[#050507] text-[#F5F5F7]">
        {children}
      </body>
    </html>
  );
}

