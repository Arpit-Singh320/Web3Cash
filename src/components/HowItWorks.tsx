"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useRef } from "react";
import { Target, ShieldCheck, Wallet, Repeat2 } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Target,
    title: "Browse Live Quests",
    description: "Projects deposit real USDC and publish quests — install an app, make a deposit, follow a social account. Every task has a verified payout you can see upfront.",
    card: {
      title: "Active Quest",
      items: [
        { label: "AquaFi — Swap $10 on mainnet", reward: "$14.00 USDC", status: "Live" },
        { label: "StellarDAO — Connect Wallet", reward: "$3.50 USDC", status: "Hot" },
        { label: "NovaNFT — Mint 1 NFT", reward: "$22.00 USDC", status: "Live" },
      ],
    },
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Complete & Get Verified",
    description: "Our on-chain verification engine checks your wallet history, transaction timestamps, and action depth. No bots. No fake clicks. Real users get paid instantly.",
    card: {
      title: "Verification Engine",
      items: [
        { label: "Wallet age check", reward: "✓ Passed", status: "Done" },
        { label: "On-chain action confirmed", reward: "✓ Verified", status: "Done" },
        { label: "Anti-Sybil score", reward: "97 / 100", status: "Green" },
      ],
    },
  },
  {
    step: "03",
    icon: Wallet,
    title: "Withdraw in USDC",
    description: "Your earnings land in your Web3Cash balance instantly. Withdraw to any wallet on Ethereum, BNB Chain, or Polygon — no minimums, no delays, no fees.",
    card: {
      title: "Your Wallet",
      items: [
        { label: "Available balance", reward: "$142.50", status: "Ready" },
        { label: "This week earned", reward: "+$38.00", status: "Active" },
        { label: "Withdrawal status", reward: "Instant", status: "Live" },
      ],
    },
  },
  {
    step: "04",
    icon: Repeat2,
    title: "Refer & Earn 10% Forever",
    description: "Share your referral link. You earn 10% of every dollar your referrals earn — forever. Real passive income. The more you recruit, the more you earn without lifting a finger.",
    card: {
      title: "Referral Income",
      items: [
        { label: "Friends referred", reward: "24 users", status: "Active" },
        { label: "This month passive", reward: "+$67.20", status: "Live" },
        { label: "Lifetime referral", reward: "10% forever", status: "Always" },
      ],
    },
  },
];

const statusColors: Record<string, string> = {
  Live: "bg-[#DC2626]/20 text-[#EF4444]",
  Hot: "bg-orange-500/20 text-orange-400",
  Done: "bg-emerald-500/20 text-emerald-400",
  Green: "bg-emerald-500/20 text-emerald-400",
  Ready: "bg-blue-500/20 text-blue-400",
  Active: "bg-[#DC2626]/20 text-[#EF4444]",
  Always: "bg-zinc-700 text-zinc-300",
};

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setActiveIndex((p) => (p + 1) % HOW_IT_WORKS.length);
    }, 4500);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const handleClick = (i: number) => {
    setActiveIndex(i);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setActiveIndex((p) => (p + 1) % HOW_IT_WORKS.length);
    }, 4500);
  };

  const active = HOW_IT_WORKS[activeIndex];

  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#050507] relative" id="quests">
      {/* Section glow */}
      <div className="absolute inset-0 bg-glow-top pointer-events-none" />
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            How Web3Cash Works
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black text-white max-w-3xl mx-auto leading-tight"
          >
            Four steps to{" "}
            <span className="gradient-red">real earnings</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-zinc-400 text-lg max-w-xl mx-auto"
          >
            No points. No NFTs. No promises. Just USDC in your wallet.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Steps list */}
          <div className="flex flex-col gap-2">
            {HOW_IT_WORKS.map((item, i) => {
              const Icon = item.icon;
              const isActive = activeIndex === i;
              return (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                  onClick={() => handleClick(i)}
                  className={`w-full text-left flex items-start gap-4 rounded-xl px-5 py-4 transition-all duration-300 ${
                    isActive
                      ? "bg-[#DC2626]/10 border border-[#DC2626]/30"
                      : "border border-transparent hover:bg-white/3 hover:border-white/8"
                  }`}
                >
                  <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    isActive ? "bg-[#DC2626] text-white" : "bg-white/6 text-zinc-600"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold transition-colors ${isActive ? "text-[#DC2626]" : "text-zinc-600"}`}>
                        {item.step}
                      </span>
                      <span className={`text-base font-bold transition-colors ${isActive ? "text-white" : "text-zinc-400"}`}>
                        {item.title}
                      </span>
                    </div>
                    <AnimatePresence>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="text-sm text-zinc-400 leading-relaxed overflow-hidden"
                        >
                          {item.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Live card preview */}
          <div className="relative h-80 sm:h-96 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.96 }}
                transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                className="w-full max-w-sm"
              >
                <SpotlightCard
                  className="rounded-2xl border border-white/8 overflow-hidden"
                  spotlightColor="rgba(220, 38, 38, 0.12)"
                >
                  <div className="p-6" style={{ background: "rgba(14,14,18,0.95)" }}>
                    <div className="flex items-center gap-2 mb-5">
                      <div className="w-2 h-2 rounded-full bg-[#DC2626] pulse-dot" />
                      <h3 className="text-sm font-bold text-white">{active.card.title}</h3>
                    </div>
                    <div className="space-y-3">
                      {active.card.items.map((item, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.08 }}
                          className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-white/3 border border-white/6"
                        >
                          <span className="text-sm text-zinc-300">{item.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{item.reward}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${statusColors[item.status] || "bg-zinc-700 text-zinc-300"}`}>
                              {item.status}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
