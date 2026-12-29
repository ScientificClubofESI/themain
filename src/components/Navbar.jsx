"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GooeyNav from "@/components/GooeyNav";
import { NAV_ITEMS } from "@/data/eventData";
import { EASE_OUT_EXPO, ScrollProgressBar } from "@/components/MotionPrimitives";

const MAIN_MARK_PATH =
  "M299.658 120.18C305.787 131.968 306.003 144.189 300.271 156.194C294.286 168.739 284.264 176.238 270.528 178.869C261.083 180.672 252.034 179.194 243.851 174.543C229.646 166.504 222.905 153.887 222.833 137.664C222.688 135.213 223.482 132.689 222.4 130.382C219.48 124.073 210.972 122.703 206.718 129.12C199.868 139.539 192.694 149.741 186.205 160.376C175.173 178.473 152.569 185.034 134.038 175.913C112.876 165.495 105.269 138.529 118.212 118.738C131.767 98.0093 145.394 77.3167 158.986 56.588C166.809 44.6915 174.668 32.795 182.455 20.8625C185.52 16.176 188.8 11.6698 193.343 8.31714C203.762 0.63851 215.298 -1.92104 227.88 1.46765C241.94 5.25289 251.277 14.3735 255.675 28.1086C259.605 40.3655 257.514 51.9736 250.34 62.6804C245.184 70.3951 240.137 78.1819 235.018 85.8965C234.045 87.4106 233.432 88.9968 233.143 90.8354C232.206 97.2883 241.796 103.958 248.069 101.11C254.414 98.2617 261.119 97.3604 268.077 98.2977C282.389 100.172 293.024 107.454 299.622 120.18H299.658ZM145.647 41.8075C146.08 25.9455 139.374 13.7967 125.891 5.39711C120.483 2.00841 113.057 0.061708 103.251 0.061708C91.7502 0.422207 80.4662 6.15416 72.5709 18.0506C57.7539 40.4376 43.0087 62.8967 28.2638 85.3197C20.6569 96.8918 12.8699 108.392 5.5515 120.18C-0.216705 129.517 -1.33431 139.755 1.47769 150.39C4.61415 162.214 11.8245 170.758 22.748 176.093C38.6827 183.88 59.0517 179.698 70.1195 166.108C76.0319 158.789 80.7186 150.57 85.91 142.711C94.3099 129.95 102.71 117.188 111.11 104.426C119.942 90.9796 128.703 77.4609 137.68 64.0863C142.222 57.2729 145.431 50.0629 145.647 41.8075Z";

const FLAME_DROP_COLORS = [
  "#FF2A00", // crimson core
  "#ED4009", // THE MAIN flame
  "#FF6B1A", // blazing orange
  "#FFA62B", // molten amber
  "#FFE066", // white-hot spark
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const navItems = useMemo(
    () => [
      { label: "Home", href: "#top", id: "top" },
      ...NAV_ITEMS.map((item) => ({
        label: item.name,
        href: item.href,
        id: item.id,
      })),
    ],
    [],
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (window.scrollY < 260) {
        setActiveIndex(0);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy synced directly to GooeyNav so molten droplets fly as you scroll.
  useEffect(() => {
    const sections = navItems
      .slice(1)
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const foundIdx = navItems.findIndex(
            (item) => item.id === visible[0].target.id,
          );
          if (foundIdx !== -1) setActiveIndex(foundIdx);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [navItems]);

  // Lock body scroll when mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const scrollToTop = (e) => {
    e.preventDefault();
    setOpen(false);
    setActiveIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <ScrollProgressBar />

      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-500">
        <div
          className={`flex items-center justify-between gap-4 transition-all duration-500 ${
            scrolled || open
              ? "h-20 px-6 md:px-10 lg:px-14 bg-[#0A0401]/78 backdrop-blur-xl border-b border-[#ED4009]/20 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
              : "h-24 px-6 md:px-12 lg:px-16 bg-gradient-to-b from-[#0A0401]/90 via-[#0A0401]/45 to-transparent border-b border-white/[0.04]"
          }`}
        >
          {/* Brand Logo */}
          <a
            href="#top"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="flex items-center shrink-0 transition-transform duration-300 hover:scale-[1.03]"
          >
            <Image
              src="/Logo.svg"
              height={32}
              width={142}
              alt="THE MAIN"
              priority
              className="h-7 md:h-8 w-auto drop-shadow-[0_0_16px_rgba(237,64,9,0.22)]"
            />
          </a>

          {/* Desktop Flame GooeyNav (React Bits WebGL2 metaball shader) */}
          <div className="hidden lg:flex items-center justify-center">
            <GooeyNav
              items={navItems}
              activeIndex={activeIndex}
              onChange={(index) => setActiveIndex(index)}
              theme="flame"
              color="#ED4009"
              activeTextColor="#FFFFFF"
              colors={FLAME_DROP_COLORS}
              size="md"
              animationTime={650}
              particleCount={18}
              timeVariance={280}
              spread={62}
              gooeyness={0.58}
              wobble={0.62}
              hoverEffect
              className="font-display"
            />
          </div>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#ED4009] hover:bg-[#FF5722] px-6 py-2.5 text-sm xl:text-[15px] font-medium text-white shadow-[0_0_24px_rgba(237,64,9,0.3)] hover:shadow-[0_0_32px_rgba(237,64,9,0.55)] transition-all duration-300"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden flex items-center justify-center w-11 h-11 rounded-full bg-[#1C0E08]/90 border border-[#ED4009]/35 text-white hover:bg-[#ED4009] transition-colors shadow-[0_0_18px_rgba(237,64,9,0.22)]"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 top-20 z-40 lg:hidden bg-[#0A0401]/96 backdrop-blur-2xl flex flex-col justify-between px-8 py-12 overflow-y-auto"
          >
            {/* Fiery ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-40 bottom-8 h-[480px] w-[480px] rounded-full opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(237,64,9,0.72) 0%, rgba(255,166,43,0.18) 38%, rgba(237,64,9,0) 68%)",
              }}
            />

            <nav className="relative z-10 flex flex-col gap-2">
              {navItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setActiveIndex(idx);
                      setOpen(false);
                    }}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.04 + idx * 0.05,
                      duration: 0.45,
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`group flex items-center justify-between py-4 border-b border-white/[0.08] font-display text-3xl sm:text-4xl font-medium transition-colors ${
                      isActive
                        ? "text-[#FF8A4D]"
                        : "text-white/90 hover:text-[#FF8A4D]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {isActive && (
                        <svg
                          viewBox="0 0 306 180"
                          fill="none"
                          aria-hidden="true"
                          className="h-5 w-auto shrink-0 overflow-visible drop-shadow-[0_0_10px_rgba(237,64,9,0.65)]"
                        >
                          <defs>
                            <linearGradient
                              id="mobile-nav-m-grad"
                              x1="0%"
                              y1="100%"
                              x2="100%"
                              y2="0%"
                            >
                              <stop offset="0%" stopColor="#C82F00" />
                              <stop offset="55%" stopColor="#ED4009" />
                              <stop offset="100%" stopColor="#FF8A4D" />
                            </linearGradient>
                          </defs>
                          <path
                            d={MAIN_MARK_PATH}
                            fill="url(#mobile-nav-m-grad)"
                          />
                        </svg>
                      )}
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-white/30 group-hover:text-[#ED4009] transition-colors">
                      0{idx + 1}
                    </span>
                  </motion.a>
                );
              })}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.45, ease: EASE_OUT_EXPO }}
              className="relative z-10 pt-8 flex flex-col gap-4"
            >
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="group w-full inline-flex items-center justify-center gap-3 rounded-full bg-[#ED4009] hover:bg-[#FF5722] py-4 px-8 text-lg font-medium text-white shadow-[0_0_32px_rgba(237,64,9,0.4)] transition-all"
              >
                <span>Register Now</span>
                <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" />
              </Link>
              <p className="text-center font-mono text-xs tracking-wider text-white/40 uppercase">
                25–27 June 2026 · ESI Algiers
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
