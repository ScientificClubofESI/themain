"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, ChevronDown } from "lucide-react";
import SlingButton from "@/components/SlingButton";
import { EVENT } from "@/data/eventData";
import {
  EASE_OUT_EXPO,
  EmberParticles,
} from "@/components/MotionPrimitives";

function CountdownStrip() {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const target = new Date(EVENT.startIso).getTime();

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({ ended: true });
        return;
      }
      setTimeLeft({
        ended: false,
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!timeLeft || timeLeft.ended) {
    return (
      <div className="inline-flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs sm:text-sm font-mono text-white/75">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/[0.1] px-3.5 py-1.5 backdrop-blur-md">
          <Calendar className="w-3.5 h-3.5 text-[#FF6B35]" />
          {EVENT.dateLabel}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/[0.1] px-3.5 py-1.5 backdrop-blur-md">
          <MapPin className="w-3.5 h-3.5 text-[#FF6B35]" />
          {EVENT.venue}
        </span>
      </div>
    );
  }

  const units = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HRS", value: timeLeft.hours },
    { label: "MIN", value: timeLeft.minutes },
    { label: "SEC", value: timeLeft.seconds },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
      {units.map((u) => (
        <div
          key={u.label}
          className="flex flex-col items-center min-w-[58px] rounded-2xl bg-white/[0.04] border border-white/[0.1] px-3 py-2 backdrop-blur-md"
        >
          <span className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-white leading-none">
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#FF8A4D] mt-1">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const router = useRouter();
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const navTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(navTimerRef.current), []);

  const handleSlingRegister = () => {
    clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      router.push("/register");
    }, 280);
  };

  // Scroll-linked parallax for the hero stage.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const logoScrollY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const logoScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const logoOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  // Smooth mouse-driven 3D tilt for the hero emblem.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 120,
    damping: 20,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), {
    stiffness: 120,
    damping: 20,
  });
  const shiftX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-16, 16]), {
    stiffness: 100,
    damping: 22,
  });

  const handleMouseMove = (e) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);

    if (spotlightRef.current) {
      spotlightRef.current.style.setProperty("--sx", `${e.clientX - rect.left}px`);
      spotlightRef.current.style.setProperty("--sy", `${e.clientY - rect.top}px`);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-20 min-h-[108svh] w-full overflow-x-clip overflow-y-visible bg-[#0A0401] flex flex-col justify-between pt-24 md:pt-28"
      style={{ paddingBottom: "clamp(7rem, 14vh, 10rem)" }}
    >
      {/* Clipped backdrop layer so glows/embers stay neat while SlingButton bursts freely */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Dotted texture background */}
      <Image
        src="/dots.svg"
        alt=""
        fill
        priority
        className="object-cover pointer-events-none select-none opacity-65"
      />

      {/* Interactive cursor spotlight over dot grid */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(620px circle at var(--sx, 50%) var(--sy, 40%), rgba(237, 64, 9, 0.16), transparent 65%)",
        }}
      />

      {/* Ambient breathing orange aura behind 3D logo */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-[820px] h-[55vw] max-h-[560px] rounded-full bg-[#ED4009] blur-[140px] z-[1]"
        animate={{ opacity: [0.14, 0.24, 0.14], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Bottom vignette fading smoothly into About */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0A0401] via-[#0A0401]/70 to-transparent z-[3]"
      />

      {/* Floating subtle ember sparks */}
      <EmberParticles className="z-[2]" />
      </div>

      {/* 3D Logo Stage (centered background depth on desktop, stacked on mobile) */}
      <motion.div
        style={{
          y: logoScrollY,
          scale: logoScrollScale,
          opacity: logoOpacity,
          perspective: 1200,
        }}
        className="relative md:absolute md:inset-0 flex items-center justify-center md:justify-end z-[2] px-4 md:px-0 pt-4 md:pt-0 pointer-events-none"
      >
        <motion.div
          style={{
            rotateX: tiltX,
            rotateY: tiltY,
            x: shiftX,
          }}
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.15, ease: EASE_OUT_EXPO }}
          className="w-full max-w-md md:max-w-[88vw] lg:max-w-[1280px] flex justify-center md:justify-end md:translate-x-[3%] md:-translate-y-[6%]"
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-full"
          >
            <Image
              src="/logo3d.webp"
              alt="THE MAIN 3D emblem"
              width={2000}
              height={1331}
              priority
              sizes="(max-width: 768px) 92vw, 90vw"
              className="w-full h-auto object-contain drop-shadow-[0_32px_90px_rgba(237,64,9,0.22)] select-none"
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Top micro badge */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 hidden md:flex items-center justify-between pt-4">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT_EXPO }}
          className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.04] border border-white/[0.1] px-4 py-1.5 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ED4009]" />
          </span>
          <span className="font-mono text-xs tracking-[0.16em] text-white/80 uppercase">
            CSE · ESI Algiers Hackathon
          </span>
        </motion.div>
      </div>

      {/* Foreground Copy & CTA */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 mt-auto pt-6 md:pt-28"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 md:gap-10">
          {/* Left column: headline + description + CTA */}
          <div className="max-w-xl flex flex-col items-center md:items-start text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: EASE_OUT_EXPO }}
              className="md:hidden mb-4 inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/[0.1] px-3.5 py-1.5 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ED4009]" />
              </span>
              <span className="font-mono text-[11px] tracking-[0.14em] text-white/80 uppercase">
                CSE · ESI Algiers
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.32, ease: EASE_OUT_EXPO }}
              className="text-[#C7C1BE] text-base sm:text-lg leading-relaxed mb-5 max-w-md"
            >
              <span className="text-white font-semibold">THE MAIN</span> is a 3-day
              hackathon where students and tech enthusiasts collaborate to solve
              real-world problems, build bold solutions, and pitch to a jury.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.44, ease: EASE_OUT_EXPO }}
              className="mb-7"
            >
              <CountdownStrip />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.54, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center justify-center md:justify-start gap-4"
            >
              {/* Register Now pill + interactive fiery SlingButton launcher */}
              <div className="inline-flex items-center gap-3 rounded-full bg-white/[0.04] border border-[#ED4009]/40 pl-7 pr-2 py-2 backdrop-blur-md shadow-[0_0_36px_rgba(237,64,9,0.28)]">
                <Link
                  href="/register"
                  className="font-display font-semibold text-lg md:text-xl text-white hover:text-[#FF9B66] transition-colors whitespace-nowrap"
                >
                  Register Now
                </Link>
                <SlingButton
                  onSend={handleSlingRegister}
                  padColor="#ED4009"
                  iconColor="#FFFFFF"
                  accentColor="#FFD166"
                  wellColor="#1B0A04"
                  bandColor="#7C2D12"
                  size={52}
                  strokeWidth={3}
                  armAt={42}
                  maxPull={130}
                  particles={20}
                  spread={82}
                  flight={130}
                  ariaLabel="Pull and launch to register"
                >
                  <ArrowUpRight className="w-5 h-5" />
                </SlingButton>
              </div>

              <a
                href="#About"
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.12] px-6 py-4 text-sm md:text-base font-medium text-white/85 hover:text-white backdrop-blur-md transition-all duration-300"
              >
                Explore Event
              </a>
            </motion.div>
          </div>

          {/* Right column: Scroll cue */}
          <motion.a
            href="#About"
            aria-label="Scroll to About section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85, duration: 0.6 }}
            className="hidden md:flex flex-col items-center gap-2 text-white/45 hover:text-[#FF8A4D] transition-colors pb-1"
          >
            <span className="font-mono text-[10px] tracking-[0.26em] uppercase [writing-mode:vertical-rl]">
              Scroll
            </span>
            <motion.span
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
