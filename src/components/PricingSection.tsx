"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { Check, Zap, Crown, Building2 } from "lucide-react";

const PLANS = [
  {
    name: "Explorer",
    icon: Zap,
    monthly: 0,
    yearly: 0,
    badge: null,
    description: "Start earning immediately. Access all public quests and basic withdrawal.",
    cta: "Start Free",
    ctaHref: "#get-started",
    features: [
      "All public quests",
      "USDC withdrawals",
      "Basic referral (10%)",
      "Real-time quest feed",
      "Multi-chain wallet support",
    ],
    highlight: false,
  },
  {
    name: "Pro",
    icon: Crown,
    monthly: 10,
    yearly: 7,
    badge: "Most Popular",
    description: "Higher rewards, exclusive campaigns, and boosted referral earnings.",
    cta: "Go Pro",
    ctaHref: "#signup-pro",
    features: [
      "Everything in Explorer",
      "2× reward multipliers",
      "Exclusive Pro-only quests",
      "Priority quest access",
      "Enhanced referral dashboard",
      "Early campaign access",
      "Dedicated support",
    ],
    highlight: true,
  },
  {
    name: "Elite",
    icon: Building2,
    monthly: 25,
    yearly: 18,
    badge: "Max Earnings",
    description: "Maximum earnings for serious Web3 participants and community builders.",
    cta: "Go Elite",
    ctaHref: "#signup-elite",
    features: [
      "Everything in Pro",
      "3× reward multipliers",
      "VIP exclusive campaigns",
      "Custom referral code",
      "Analytics dashboard",
      "API access",
      "White-glove onboarding",
    ],
    highlight: false,
  },
];

export function PricingSection() {
  const [isYearly, setIsYearly] = useState(true);

  return (
    <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[#050507] relative" id="pricing">
      <div className="section-divider absolute top-0 left-0 right-0" />
      <div className="absolute inset-0 bg-glow-top pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-4"
          >
            Crodeye Membership
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black text-white mb-4"
          >
            Earn more with{" "}
            <span className="gradient-red">premium</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 max-w-lg mx-auto mb-8"
          >
            Upgrade for multiplied rewards. Members consistently earn 2–3× more per quest.
          </motion.p>

          {/* Toggle */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full p-1 border border-white/10"
            style={{ background: "rgba(14,14,18,0.8)" }}
          >
            <button
              onClick={() => setIsYearly(true)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                isYearly ? "bg-[#DC2626] text-white shadow-lg" : "text-zinc-400"
              }`}
            >
              Yearly — Save 30%
            </button>
            <button
              onClick={() => setIsYearly(false)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                !isYearly ? "bg-[#DC2626] text-white shadow-lg" : "text-zinc-400"
              }`}
            >
              Monthly
            </button>
          </motion.div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan, i) => {
            const Icon = plan.icon;
            const price = isYearly ? plan.yearly : plan.monthly;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative flex flex-col rounded-2xl p-6 border transition-all duration-300 hover:-translate-y-1 ${
                  plan.highlight
                    ? "border-[#DC2626]/50 glow-red"
                    : "border-white/8 hover:border-white/16"
                }`}
                style={{
                  background: plan.highlight
                    ? "linear-gradient(135deg, rgba(220,38,38,0.08) 0%, rgba(14,14,18,0.95) 100%)"
                    : "rgba(14,14,18,0.85)",
                  backdropFilter: "blur(16px)",
                }}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#DC2626] text-white">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${plan.highlight ? "bg-[#DC2626]" : "bg-white/8"}`}>
                    <Icon className={`w-5 h-5 ${plan.highlight ? "text-white" : "text-zinc-400"}`} />
                  </div>
                  <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                </div>

                <p className="text-sm text-zinc-400 mb-6">{plan.description}</p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-2">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={isYearly ? "y" : "m"}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-4xl font-black text-white"
                    >
                      ${price}
                    </motion.span>
                  </AnimatePresence>
                  {price > 0 && <span className="text-zinc-500 text-sm">/month</span>}
                </div>
                {isYearly && price > 0 && (
                  <p className="text-xs text-zinc-600 mb-6">
                    Billed ${price * 12}/year · Save ${(plan.monthly - plan.yearly) * 12}/year
                  </p>
                )}
                {price === 0 && <p className="text-xs text-zinc-600 mb-6">Free forever</p>}

                {/* CTA */}
                <a
                  href={plan.ctaHref}
                  className={`block w-full text-center py-3 rounded-xl font-bold text-sm transition-all duration-200 mb-6 ${
                    plan.highlight
                      ? "bg-[#DC2626] hover:bg-[#EF4444] text-white glow-red"
                      : "bg-white/8 hover:bg-white/14 text-white border border-white/12"
                  }`}
                >
                  {plan.cta}
                </a>

                {/* Features */}
                <ul className="space-y-2.5">
                  {plan.features.map((f, fi) => (
                    <li key={fi} className="flex items-start gap-2.5">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? "text-[#EF4444]" : "text-zinc-600"}`} />
                      <span className="text-sm text-zinc-300">{f}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Enterprise note */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl px-8 py-6 border border-white/8"
          style={{ background: "rgba(14,14,18,0.6)", backdropFilter: "blur(12px)" }}
        >
          <div>
            <p className="text-base font-bold text-white">Running a Web3 project?</p>
            <p className="text-sm text-zinc-400">Pay per verified user action — CPI, CPA, CPL campaigns from $500 budget.</p>
          </div>
          <a href="#launch" className="shrink-0 px-6 py-3 rounded-xl border border-[#DC2626]/40 text-[#EF4444] font-semibold text-sm hover:bg-[#DC2626]/10 transition-all duration-200">
            Launch Campaign →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
