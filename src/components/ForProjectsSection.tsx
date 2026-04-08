"use client";

import { motion } from "motion/react";
import { BarChart2, Shield, Zap, Globe, DollarSign, Target } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";

const FEATURES = [
  {
    icon: Target,
    title: "Pay Per Verified Action",
    description: "Only pay for real, on-chain verified user completions. CPI, CPA, CPL — choose your pricing model. No impressions, no clicks, no waste.",
  },
  {
    icon: Shield,
    title: "Anti-Sybil by Design",
    description: "Every user completing your quest is scored against our proprietary Sybil detection engine. Wallet age, transaction depth, behavioral signals. Bot farms get blocked instantly.",
  },
  {
    icon: BarChart2,
    title: "Real-Time Analytics",
    description: "See live completion rates, wallet addresses, chain activity, and cohort retention for every user acquired. Export raw data. Connect to your analytics stack.",
  },
  {
    icon: Zap,
    title: "Go Live in 2 Hours",
    description: "Deposit USDC, define your quest criteria, hit publish. Campaigns go through a fast verification check and go live to 38K+ active earners within hours.",
  },
  {
    icon: Globe,
    title: "Multi-Chain Coverage",
    description: "Reach users on Ethereum, BNB Chain, Polygon, Arbitrum, and Solana from a single campaign dashboard. Chain-specific targeting available.",
  },
  {
    icon: DollarSign,
    title: "Budget Stays in Escrow",
    description: "Your USDC sits in a verified smart contract — never in our custody. Unused budget returns automatically when a campaign ends. Full transparency, always.",
  },
];

export function ForProjectsSection() {
  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#050507] relative" id="launch">
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            For Web3 Projects
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black text-white max-w-3xl mx-auto"
          >
            The{" "}
            <span className="gradient-red">ironSource</span>{" "}
            for Web3
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-zinc-400 text-lg max-w-2xl mx-auto"
          >
            Web3 projects spent $4–6B on marketing in 2023 with less than 5% measurable ROI.
            Web3Cash gives you real CPI infrastructure — like Web2 has, but for dApps.
          </motion.p>
        </div>

        {/* Metrics comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16"
        >
          {[
            { label: "Twitter Influencer", cpi: "$80–$400", verified: "No" , color: "border-red-900/30", bad: true },
            { label: "Airdrop Farmers", cpi: "$2–$5", verified: "No (bots)", color: "border-red-900/30", bad: true },
            { label: "Web3Cash Campaign", cpi: "$15–$25", verified: "✓ 100% Verified", color: "border-[#DC2626]/40 glow-red", bad: false },
          ].map((row, i) => (
            <div
              key={i}
              className={`rounded-2xl p-6 border ${row.color} ${row.bad ? "opacity-70" : ""}`}
              style={{ background: row.bad ? "rgba(14,14,18,0.6)" : "rgba(220,38,38,0.06)" }}
            >
              <p className="text-sm font-bold text-zinc-400 mb-3">{row.label}</p>
              <p className={`text-2xl font-black mb-1 ${row.bad ? "text-zinc-500" : "text-white"}`}>{row.cpi}</p>
              <p className="text-xs text-zinc-600">Avg cost per user</p>
              <div className={`mt-3 text-xs font-semibold ${row.bad ? "text-red-600" : "text-emerald-400"}`}>
                On-chain verified: {row.verified}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <SpotlightCard
                  className="rounded-2xl border border-white/7 h-full"
                  spotlightColor="rgba(220, 38, 38, 0.1)"
                >
                  <div className="p-6 h-full" style={{ background: "rgba(14,14,18,0.9)" }}>
                    <div className="w-10 h-10 rounded-xl bg-[#DC2626]/12 border border-[#DC2626]/20 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-[#EF4444]" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{f.description}</p>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* Launch CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <a
            href="#launch-campaign"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-xl bg-[#DC2626] hover:bg-[#EF4444] text-white font-bold text-base transition-all duration-200 glow-red hover:glow-red-strong hover:scale-105"
          >
            Launch Your First Campaign
          </a>
          <p className="text-xs text-zinc-600 mt-3">Min budget $500 · No setup fees · Live in 2 hours</p>
        </motion.div>
      </div>
    </section>
  );
}
