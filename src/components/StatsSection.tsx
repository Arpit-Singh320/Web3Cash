"use client";

import { motion } from "motion/react";
import CountUp from "@/components/CountUp";

// format:true → divide by 1000 and show "K" suffix (e.g. 2400000 → 2.4K)
const STATS = [
  { to: 2.4,  prefix: "$", suffix: "M+", label: "Total cashback paid" },
  { to: 38,   prefix: "",  suffix: "K+", label: "Active earners globally" },
  { to: 240,  prefix: "",  suffix: "+",  label: "Web3 projects listed" },
  { to: 18,   prefix: "$", suffix: "",   label: "Avg reward per user acquired" },
  { to: 99.2, prefix: "",  suffix: "%",  label: "Quest verification accuracy" },
  { to: 10,   prefix: "",  suffix: "%",  label: "Lifetime referral earnings" },
];

export function StatsSection() {
  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden" id="stats">
      <div className="section-divider absolute top-0 left-0 right-0" />

      {/* Ambient red glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(220,38,38,0.08) 0%, transparent 70%)" }} />
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            By the Numbers
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black text-white"
          >
            The platform that{" "}
            <span className="gradient-red">pays for real</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-px rounded-2xl overflow-hidden border border-white/6">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center justify-center py-10 px-6 text-center"
              style={{ background: "rgba(14,14,18,0.8)", backdropFilter: "blur(12px)" }}
            >
              <div className="text-4xl sm:text-5xl font-black mb-2 gradient-red" style={{ fontFamily: "'Quadrillion', sans-serif" }}>
                {stat.prefix}
                <CountUp
                  from={0}
                  to={stat.to}
                  duration={2}
                  className="inline"
                />
                {stat.suffix}
              </div>
              <p className="text-sm text-zinc-500 font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="section-divider absolute bottom-0 left-0 right-0" />
    </section>
  );
}
