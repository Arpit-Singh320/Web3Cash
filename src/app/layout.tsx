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
      <body className="antialiased bg-[#050507] text-[#F5F5F7]">
        {children}
      </body>
    </html>
  );
}
