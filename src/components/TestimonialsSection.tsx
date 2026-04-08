"use client";

import { motion } from "motion/react";

const TESTIMONIALS = [
  {
    quote: "We acquired 2,400 verified wallet users in 8 days at an effective CPI of $19. That's better than anything we've gotten from Twitter influencers — and we can prove every single wallet actually used the protocol.",
    name: "Dmitri K.",
    role: "Growth Lead",
    project: "AquaFi Protocol",
    earned: "2,400 users",
    chain: "ETH",
  },
  {
    quote: "I've made $847 in the last 3 weeks just completing quests in my spare time. The 10% referral bonus from the 14 friends I've brought in is adding another $60–80/month passively. This is genuinely the only Web3 platform where I feel I'm getting real value.",
    name: "Priya S.",
    role: "Web3 Enthusiast",
    project: "Top Earner — Mumbai",
    earned: "$847 earned",
    chain: "MATIC",
  },
  {
    quote: "The verification engine is the real deal. We ran an airdrop last year and 60% turned out to be bots. Web3Cash's Sybil scoring caught every irregular wallet before they even touched our campaign. The 240 users we acquired are all real traders.",
    name: "Marcus T.",
    role: "Co-Founder",
    project: "NovaNFT",
    earned: "240 verified users",
    chain: "ETH",
  },
  {
    quote: "We were skeptical of any quest platform after Galxe. But Web3Cash is fundamentally different — it's performance marketing, not badge farming. We set our CPA at $22, we only pay when verified, and our conversion to active users was 71% (vs 12% from Twitter campaigns).",
    name: "Yuki L.",
    role: "Marketing Director",
    project: "StellarDAO",
    earned: "71% conversion",
    chain: "MATIC",
  },
];

export function TestimonialsSection() {
  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#0E0E12] relative" id="social-proof">
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            Social Proof
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black text-white"
          >
            What they're saying
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl p-6 border border-white/7 flex flex-col gap-4"
              style={{ background: "rgba(14,14,18,0.85)" }}
            >
              {/* Quote */}
              <p className="text-sm text-zinc-300 leading-relaxed flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Divider */}
              <div className="h-px bg-white/6" />

              {/* Author */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#DC2626]/20 border border-[#DC2626]/30 flex items-center justify-center text-sm font-black text-[#DC2626]">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{t.name}</p>
                    <p className="text-xs text-zinc-500">{t.role} · {t.project}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-[#EF4444]">{t.earned}</p>
                  <p className="text-xs text-zinc-600 font-mono">{t.chain}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="section-divider absolute bottom-0 left-0 right-0" />
    </section>
  );
}
