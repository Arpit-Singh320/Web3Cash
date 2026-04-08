"use client";

import { motion } from "motion/react";
import { Zap, Users, Clock, ArrowRight, TrendingUp, Star } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";

const QUESTS = [
  {
    project: "AquaFi Protocol",
    chain: "ETH",
    task: "Swap $10 on AquaFi DEX",
    reward: "$14.00",
    timeLeft: "23h 14m",
    completions: 1840,
    cap: 2500,
    category: "DeFi",
    hot: true,
    color: "#3B82F6",
    spotlightRgba: "rgba(59, 130, 246, 0.12)" as const,
  },
  {
    project: "NovaNFT",
    chain: "ETH",
    task: "Mint 1 NFT from genesis collection",
    reward: "$22.00",
    timeLeft: "5h 30m",
    completions: 690,
    cap: 750,
    category: "NFT",
    hot: true,
    color: "#8B5CF6",
    spotlightRgba: "rgba(139, 92, 246, 0.12)" as const,
  },
  {
    project: "StellarDAO",
    chain: "MATIC",
    task: "Connect wallet & vote on Proposal #4",
    reward: "$3.50",
    timeLeft: "48h",
    completions: 340,
    cap: 5000,
    category: "DAO",
    hot: false,
    color: "#EC4899",
    spotlightRgba: "rgba(236, 72, 153, 0.12)" as const,
  },
  {
    project: "OrbitGame",
    chain: "BNB",
    task: "Play 3 matches in Orbit Arena",
    reward: "$8.00",
    timeLeft: "12h",
    completions: 2100,
    cap: 3000,
    category: "GameFi",
    hot: false,
    color: "#F59E0B",
    spotlightRgba: "rgba(245, 158, 11, 0.12)" as const,
  },
  {
    project: "PulseLP",
    chain: "ARB",
    task: "Add liquidity ($50 min) to ETH/USDC pool",
    reward: "$37.00",
    timeLeft: "72h",
    completions: 88,
    cap: 200,
    category: "DeFi",
    hot: true,
    color: "#10B981",
    spotlightRgba: "rgba(16, 185, 129, 0.12)" as const,
  },
  {
    project: "ZeroSwap",
    chain: "BNB",
    task: "Install ZeroSwap mobile app & connect",
    reward: "$10.00",
    timeLeft: "38h",
    completions: 1200,
    cap: 2000,
    category: "App",
    hot: false,
    color: "#DC2626",
    spotlightRgba: "rgba(220, 38, 38, 0.12)" as const,
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  DeFi: "bg-blue-500/15 text-blue-400",
  NFT: "bg-purple-500/15 text-purple-400",
  DAO: "bg-pink-500/15 text-pink-400",
  GameFi: "bg-amber-500/15 text-amber-400",
  App: "bg-[#DC2626]/15 text-[#EF4444]",
};

export function LiveQuestFeed() {
  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#0E0E12] relative" id="campaigns">
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 mb-12">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-3"
            >
              Live Quest Board
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl font-black text-white"
            >
              Real projects, paying{" "}
              <span className="gradient-red">right now</span>
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass-red border border-[#DC2626]/25"
          >
            <span className="w-2 h-2 rounded-full bg-[#DC2626] pulse-dot" />
            <span className="text-sm text-[#EF4444] font-medium">
              <strong>38,420</strong> users online
            </span>
          </motion.div>
        </div>

        {/* Quest cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {QUESTS.map((quest, i) => {
            const pct = Math.round((quest.completions / quest.cap) * 100);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <SpotlightCard
                  className="rounded-2xl border border-white/7 h-full overflow-hidden"
                  spotlightColor={quest.spotlightRgba}
                >
                  <div className="p-5 flex flex-col h-full" style={{ background: "rgba(14,14,18,0.9)" }}>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-white">{quest.project}</span>
                          {quest.hot && (
                            <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-[#DC2626]/20 text-[#EF4444] font-medium">
                              <TrendingUp className="w-3 h-3" /> Hot
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${CATEGORY_COLORS[quest.category]}`}>
                            {quest.category}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-md bg-white/6 text-zinc-400 font-mono">
                            {quest.chain}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xl font-black text-white" style={{ fontFamily: "'Quadrillion', sans-serif" }}>{quest.reward}</p>
                        <p className="text-xs text-zinc-500">USDC</p>
                      </div>
                    </div>

                    {/* Task */}
                    <p className="text-sm text-zinc-300 mb-4 flex-1">{quest.task}</p>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {quest.completions.toLocaleString()} / {quest.cap.toLocaleString()} slots
                        </span>
                        <span>{pct}% filled</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: i * 0.08 + 0.3, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${quest.color}88, ${quest.color})` }}
                        />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="w-3 h-3" />
                        {quest.timeLeft} left
                      </span>
                      <button className="flex items-center gap-1.5 text-xs font-bold text-white px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#EF4444] transition-colors duration-200">
                        <Zap className="w-3.5 h-3.5" />
                        Claim Quest
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* View all CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <a
            href="#all-quests"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-white/10 text-white font-semibold text-sm hover:border-[#DC2626]/40 hover:bg-[#DC2626]/6 transition-all duration-200"
          >
            <Star className="w-4 h-4 text-[#DC2626]" />
            View All 240+ Active Quests
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
      <div className="section-divider absolute bottom-0 left-0 right-0" />
    </section>
  );
}
