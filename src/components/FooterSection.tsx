"use client";

import { motion } from "motion/react";
import { Send, Globe, MessageCircle, Code2, ArrowRight } from "lucide-react";
import Image from "next/image";

const FOOTER_LINKS = {
  Platform: [
    { label: "Quest Board", href: "#quests" },
    { label: "Live Campaigns", href: "#campaigns" },
    { label: "Leaderboard", href: "#leaderboard" },
    { label: "Referral Program", href: "#referral" },
    { label: "Withdrawal", href: "#cashback" },
  ],
  Projects: [
    { label: "Launch Campaign", href: "#launch" },
    { label: "Campaign Analytics", href: "#analytics" },
    { label: "Verification Engine", href: "#verify" },
    { label: "API Documentation", href: "#docs" },
    { label: "Pricing", href: "#pricing" },
  ],
  Company: [
    { label: "About", href: "#about" },
    { label: "Blog", href: "#blog" },
    { label: "Careers", href: "#careers" },
    { label: "Security", href: "#security" },
    { label: "Contact", href: "#contact" },
  ],
  Legal: [
    { label: "Terms of Service", href: "#terms" },
    { label: "Privacy Policy", href: "#privacy" },
    { label: "Cookie Policy", href: "#cookies" },
    { label: "AML Policy", href: "#aml" },
  ],
};

const CHAINS = ["ETH", "BNB", "MATIC", "ARB", "SOL"];

export function FooterSection() {
  return (
    <footer className="w-full bg-[#050507] relative" id="footer">
      {/* CTA Banner */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 relative overflow-hidden" id="cta">
        <div className="section-divider absolute top-0 left-0 right-0" />
        {/* Red glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
            style={{ background: "radial-gradient(ellipse, rgba(220,38,38,0.14) 0%, transparent 65%)" }} />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-red border border-[#DC2626]/30 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-[#DC2626] pulse-dot" />
            <span className="text-xs font-medium text-[#EF4444]">240+ Active Campaigns — Live Now</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black text-white mb-6 leading-tight"
          >
            Ready to earn{" "}
            <span className="gradient-red text-glow-red">your first $100?</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-zinc-400 mb-10 max-w-xl mx-auto"
          >
            Connect your wallet, pick a quest, and get paid in USDC in under 10 minutes.
            No subscription needed to start.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 items-center justify-center"
          >
            <a
              href="#get-started"
              className="group flex items-center gap-2 px-10 py-4 rounded-xl bg-[#DC2626] hover:bg-[#EF4444] text-white font-bold text-base transition-all duration-200 glow-red hover:glow-red-strong hover:scale-105"
            >
              Connect Wallet & Start
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#launch"
              className="flex items-center gap-2 px-10 py-4 rounded-xl glass border border-white/10 text-white font-medium text-base hover:border-[#DC2626]/40 transition-all duration-200"
            >
              I have a project →
            </a>
          </motion.div>

          {/* Chain support */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-2 mt-10 flex-wrap"
          >
            <span className="text-xs text-zinc-600">Supported chains:</span>
            {CHAINS.map((c) => (
              <span key={c} className="text-xs px-2.5 py-1 rounded-md bg-white/5 border border-white/8 text-zinc-400 font-mono">
                {c}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer proper */}
      <div className="px-4 sm:px-6 lg:px-8 py-16 border-t border-white/6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
            {/* Brand */}
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <Image src="/logo.png" alt="Web3Cash" width={36} height={36} className="rounded-xl" />
                <span className="text-xl font-black text-white" style={{ fontFamily: "'Quadrillion', sans-serif" }}>
                  Web3<span className="text-[#DC2626]">Cash</span>
                </span>
              </div>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6 max-w-[240px]">
                The CPI/CPA performance network for Web3. Real cash, verified on-chain, withdrawable anywhere.
              </p>
              <div className="flex items-center gap-3">
                {[MessageCircle, Send, Code2, Globe].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/5 border border-white/8 text-zinc-500 hover:text-white hover:border-[#DC2626]/40 hover:bg-[#DC2626]/10 transition-all duration-200"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title} className="col-span-1">
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-600 mb-4">{title}</h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="text-sm text-zinc-500 hover:text-white transition-colors duration-200">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/6">
            <p className="text-xs text-zinc-700">
              © 2025 Web3Cash. All rights reserved. Rewards are paid in USDC stablecoin.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs text-zinc-700">Built on Ethereum · Audited by CertiK</span>
              <div className="w-2 h-2 rounded-full bg-[#DC2626] pulse-dot" title="All systems operational" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
