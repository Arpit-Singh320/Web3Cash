"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Zap, Target, BarChart2, HelpCircle, DollarSign, Users } from "lucide-react";
import Image from "next/image";

export function Web3CashNav() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = {
    Platform: [
      { icon: Target, title: "Quest Board", description: "Browse & complete dApp quests", href: "#quests" },
      { icon: Zap, title: "Live Campaigns", description: "Active projects paying users now", href: "#campaigns" },
      { icon: BarChart2, title: "Leaderboard", description: "Top earners this week", href: "#leaderboard" },
      { icon: DollarSign, title: "Cashback", description: "Withdraw your USDC earnings", href: "#cashback" },
    ],
    For_Projects: [
      { icon: Users, title: "Launch Campaign", description: "Acquire verified on-chain users", href: "#launch" },
      { icon: BarChart2, title: "Analytics", description: "CPI, CPA, CPL dashboards", href: "#analytics" },
      { icon: HelpCircle, title: "Documentation", description: "Integration & API guides", href: "#docs" },
      { icon: DollarSign, title: "Pricing", description: "Pay per verified user action", href: "#pricing" },
    ],
  };

  const menuLabels: Record<string, string> = {
    Platform: "Platform",
    For_Projects: "For Projects",
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
      <div className="mx-auto w-full max-w-7xl">
        {/* Desktop Nav */}
        <motion.div
          className="relative mx-auto hidden lg:block"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          onMouseLeave={() => setActiveMenu(null)}
        >
          <div className="mx-auto w-fit rounded-2xl glass border border-white/10 shadow-2xl overflow-hidden"
            style={{ background: "rgba(14,14,18,0.85)", backdropFilter: "blur(24px)" }}>
            <div className="flex items-center justify-between gap-2 pl-5 pr-3 py-2.5">
              {/* Logo */}
              <a href="#" className="flex items-center gap-2.5 mr-6 flex-shrink-0">
                <Image src="/logo.png" alt="Web3Cash" width={32} height={32} className="rounded-lg" />
                <span className="text-lg font-bold text-white font-['Outfit']">
                  Web3<span className="text-[#DC2626]">Cash</span>
                </span>
              </a>

              {/* Nav Links */}
              <div className="flex items-center gap-1">
                {Object.keys(menuItems).map((key) => (
                  <button
                    key={key}
                    onMouseEnter={() => setActiveMenu(key)}
                    className={`px-4 py-2 text-sm font-light rounded-full transition-colors duration-200 ${
                      activeMenu === key
                        ? "text-white bg-white/8"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {menuLabels[key]}
                  </button>
                ))}
                <a
                  href="#pricing"
                  className="px-4 py-2 text-sm font-light text-zinc-400 hover:text-white rounded-full transition-colors duration-200"
                  onMouseEnter={() => setActiveMenu(null)}
                >
                  Pricing
                </a>
                <a
                  href="#about"
                  className="px-4 py-2 text-sm font-light text-zinc-400 hover:text-white rounded-full transition-colors duration-200"
                  onMouseEnter={() => setActiveMenu(null)}
                >
                  About
                </a>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-2 ml-6">
                <a
                  href="#"
                  className="px-4 py-2 text-sm font-light text-zinc-400 hover:text-white transition-colors"
                  onMouseEnter={() => setActiveMenu(null)}
                >
                  Log in
                </a>
                <a
                  href="#get-started"
                  className="px-5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#EF4444] text-white text-sm font-semibold transition-all duration-200 glow-red"
                  onMouseEnter={() => setActiveMenu(null)}
                >
                  Start Earning →
                </a>
              </div>
            </div>

            {/* Dropdown */}
            <AnimatePresence>
              {activeMenu && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  className="overflow-hidden border-t border-white/6"
                >
                  <div className="p-2">
                    <div className="grid grid-cols-2 gap-2 w-[560px]">
                      {menuItems[activeMenu as keyof typeof menuItems].map((item, i) => {
                        const Icon = item.icon;
                        return (
                          <motion.a
                            key={item.title}
                            href={item.href}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: i * 0.04 }}
                            className="group flex items-start gap-3 rounded-xl p-3.5 hover:bg-white/5 border border-transparent hover:border-white/8 transition-all duration-200"
                          >
                            <div className="shrink-0 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/20 p-2">
                              <Icon className="w-4 h-4 text-[#EF4444]" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-white group-hover:text-[#EF4444] transition-colors">
                                {item.title}
                              </p>
                              <p className="text-xs text-zinc-500 mt-0.5">{item.description}</p>
                            </div>
                          </motion.a>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Mobile Nav */}
        <motion.div
          className="lg:hidden"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(14,14,18,0.92)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-center justify-between pl-4 pr-3 py-3">
              <a href="#" className="flex items-center gap-2">
                <Image src="/logo.png" alt="Web3Cash" width={28} height={28} className="rounded-lg" />
                <span className="text-lg font-bold text-white font-['Outfit']">
                  Web3<span className="text-[#DC2626]">Cash</span>
                </span>
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DC2626] text-white"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden border-t border-white/6"
                >
                  <div className="px-4 py-4 space-y-3">
                    <a href="#pricing" className="block py-2 text-sm text-zinc-300 hover:text-white">Pricing</a>
                    <a href="#about" className="block py-2 text-sm text-zinc-300 hover:text-white">About</a>
                    <a href="#" className="block py-2 text-sm text-zinc-400 hover:text-white">Log in</a>
                    <a href="#get-started" className="block w-full text-center px-6 py-2.5 rounded-lg bg-[#DC2626] text-white text-sm font-semibold">
                      Start Earning →
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </nav>
  );
}
