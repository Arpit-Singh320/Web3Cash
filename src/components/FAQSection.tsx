"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How is Web3Cash different from Galxe or Layer3?",
    a: "Web3Cash pays real USDC directly to your wallet — not points, not NFTs, not platform credit. You can withdraw to any wallet on any supported chain immediately. We also offer a 10% lifetime referral bonus, so you earn passively from every user you bring in forever. Galxe and Layer3 are credential-focused; we're a performance marketing network for real cashback.",
  },
  {
    q: "How do I know quest rewards are real?",
    a: "Every campaign on Web3Cash is pre-funded. Projects deposit USDC into a smart contract escrow before their quest goes live. If the campaign ends or funds run out, no new quests appear. You can view on-chain escrow balances for any active campaign in real time.",
  },
  {
    q: "How does on-chain verification work?",
    a: "Our verification engine indexes your wallet's transaction history across supported chains. It checks that the required action (e.g., a swap, deposit, or mint) actually occurred at or after your quest start time, meets the minimum amount criteria, and wasn't triggered by a known bot address. Passing users get credited instantly — usually within 60 seconds of the transaction confirming.",
  },
  {
    q: "Can I get banned for farming quests?",
    a: "Only if you're actively gaming the system — using multiple wallets, bots, or circular transactions. Legitimate users who complete real actions with their primary wallet are never at risk. Our anti-Sybil system scores wallets by age, activity history, and behavioral patterns. Real users score 90+. Bot farms score under 40 and get permanently blocked.",
  },
  {
    q: "What chains are supported for withdrawal?",
    a: "You can currently withdraw USDC on Ethereum Mainnet, BNB Chain, and Polygon. We're adding Solana, Arbitrum, and TON in Q2 2025. Withdrawals are instant with no minimum amount and we cover gas for Polygon withdrawals up to $100/week.",
  },
  {
    q: "My referral earned $500 this month. How much do I get?",
    a: "You automatically receive 10% of their total earnings — so $50 in this case — credited to your balance instantly as they complete quests. This 10% applies forever, for every user you've referred, for as long as they're active on the platform. There is no cap.",
  },
  {
    q: "I'm a project founder. How do I list a campaign?",
    a: "Click 'Launch Campaign', connect your wallet, deposit at least $500 in USDC, define your quest requirements (what action, what minimum amount, which chains), and set your payout per verified user. Campaigns go live within 2 hours of review. We charge 10% of total campaign spend as our platform fee — no monthly fees, no setup costs.",
  },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#050507] relative" id="faq">
      <div className="section-divider absolute top-0 left-0 right-0" />

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            FAQ
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black text-white"
          >
            Everything you need to know
          </motion.h2>
        </div>

        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-xl border overflow-hidden transition-colors duration-200 ${
                open === i ? "border-[#DC2626]/30" : "border-white/6 hover:border-white/12"
              }`}
              style={{ background: "rgba(14,14,18,0.8)" }}
            >
              <button
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className={`text-base font-semibold transition-colors ${open === i ? "text-white" : "text-zinc-300"}`}>
                  {faq.q}
                </span>
                <motion.div
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="shrink-0"
                >
                  <ChevronDown className={`w-5 h-5 transition-colors ${open === i ? "text-[#DC2626]" : "text-zinc-600"}`} />
                </motion.div>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-4">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
