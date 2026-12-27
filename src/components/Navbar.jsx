"use client";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import AnimatedLogo from "./AnimatedLogo";
import BurnRegisterLink from "./BurnRegisterLink";

const NAVBAR_ELEMENTS = [
  { name: "About", id: "About", link: "#About" },
  { name: "Mentors", id: "Mentors", link: "#Mentors" },
  { name: "Agenda", id: "Agenda", link: "#Agenda" },
  { name: "Sponsor", id: "Sponsor", link: "#Sponsor" },
  { name: "FAQs", id: "FAQs", link: "#FAQs" },
];

function resize(breakpoint) {
  const [mobile, setMobile] = useState(false);
  const checkwidth = () => {
    setMobile(window.innerWidth < breakpoint);
  };
  useEffect(() => {
    checkwidth();
    window.addEventListener("resize", checkwidth);
    return () => window.removeEventListener("resize", checkwidth);
  }, [breakpoint]);
  return mobile;
}

function MiniCampfire({ className = "" }) {
  return (
    <svg
      width="40"
      height="30"
      viewBox="0 0 40 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none overflow-visible drop-shadow-[0_0_12px_rgba(237,64,9,0.85)] ${className}`}
    >
      <defs>
        <radialGradient id="mcGlow" cx="50%" cy="68%" r="50%">
          <stop offset="0%" stopColor="#FF9E2C" stopOpacity="0.6" />
          <stop offset="55%" stopColor="#ED4009" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ED4009" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mcOuterFlame" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#C41E04" />
          <stop offset="48%" stopColor="#ED4009" />
          <stop offset="85%" stopColor="#FF6B18" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#FF9D2E" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="mcMidFlame" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#ED4009" />
          <stop offset="45%" stopColor="#FF8E1E" />
          <stop offset="90%" stopColor="#FFD368" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFF0B2" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="mcCoreFlame" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#FFCA58" />
          <stop offset="55%" stopColor="#FFF2B8" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="mcLogLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B2114" />
          <stop offset="55%" stopColor="#5C321C" />
          <stop offset="100%" stopColor="#9C3C14" />
        </linearGradient>
        <linearGradient id="mcLogRight" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2D180E" />
          <stop offset="55%" stopColor="#4E2A17" />
          <stop offset="100%" stopColor="#B84414" />
        </linearGradient>
        <radialGradient id="mcCoalBed" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC85C" />
          <stop offset="45%" stopColor="#ED4009" />
          <stop offset="100%" stopColor="#2A0E06" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="20" cy="21" rx="18" ry="12" fill="url(#mcGlow)" />
      <circle cx="15" cy="9" r="1.05" fill="#FFE08C" className="mini-spark" />
      <circle cx="25" cy="7.5" r="0.85" fill="#FF8424" className="mini-spark" style={{ animationDelay: "0.42s", animationDuration: "1.4s" }} />
      <circle cx="19.5" cy="6" r="0.7" fill="#FFF3BF" className="mini-spark" style={{ animationDelay: "0.88s", animationDuration: "1.15s" }} />
      <circle cx="22.5" cy="10" r="0.65" fill="#FF6518" className="mini-spark" style={{ animationDelay: "0.2s", animationDuration: "1.55s" }} />
      <path d="M15.8 22.8C12.2 21.8 10.6 18.6 12.1 15.1C12.9 13.3 13.2 12 13.1 10.7C14.7 12.4 16.5 14.5 17.5 17.6C18.1 19.6 17.4 21.8 15.8 22.8Z" fill="url(#mcOuterFlame)" className="mini-flame-side-left" />
      <path d="M24.2 22.8C27.8 21.8 29.4 18.6 27.9 15.1C27.1 13.3 26.8 12 26.9 10.7C25.3 12.4 23.5 14.5 22.5 17.6C21.9 19.6 22.6 21.8 24.2 22.8Z" fill="url(#mcOuterFlame)" className="mini-flame-side-right" />
      <path d="M20 2.5C22.4 6.2 27.1 9.6 27.1 15.5C27.1 20.1 23.8 23.3 20 23.3C16.2 23.3 12.9 20.1 12.9 15.5C12.9 10.6 16.4 7.7 18.1 5.4C18.6 7.4 19.2 7.8 20 2.5Z" fill="url(#mcOuterFlame)" className="mini-flame-outer" />
      <path d="M20 7.2C22.1 10.3 25 12.6 25 16.8C25 20.1 22.75 22.5 20 22.5C17.25 22.5 15 20.1 15 16.8C15 12.8 17.9 10.3 20 7.2Z" fill="url(#mcMidFlame)" className="mini-flame-inner" />
      <path d="M20 12.4C21.35 14.3 22.8 15.9 22.8 18.3C22.8 20.2 21.55 21.6 20 21.6C18.45 21.6 17.2 20.2 17.2 18.3C17.2 15.9 18.65 14.3 20 12.4Z" fill="url(#mcCoreFlame)" className="mini-flame-inner" style={{ animationDelay: "0.18s", animationDuration: "0.52s" }} />
      <ellipse cx="20" cy="23.4" rx="7.2" ry="2.2" fill="url(#mcCoalBed)" className="mini-coal-pulse" />
      <ellipse cx="10.2" cy="25.6" rx="2.9" ry="1.6" fill="#2A2422" stroke="#4D372B" strokeWidth="0.4" />
      <ellipse cx="29.8" cy="25.6" rx="2.9" ry="1.6" fill="#2A2422" stroke="#4D372B" strokeWidth="0.4" />
      <ellipse cx="14.6" cy="26.8" rx="3.1" ry="1.5" fill="#322A26" stroke="#6B4028" strokeWidth="0.4" />
      <ellipse cx="25.4" cy="26.8" rx="3.1" ry="1.5" fill="#322A26" stroke="#6B4028" strokeWidth="0.4" />
      <ellipse cx="20" cy="27.2" rx="3.4" ry="1.5" fill="#3A2E29" stroke="#854524" strokeWidth="0.45" />
      <path d="M9.8 25.1L29.2 19.8C30 19.6 30.7 20.1 30.9 20.9C31.1 21.7 30.6 22.4 29.8 22.6L10.4 27.9C9.6 28.1 8.9 27.6 8.7 26.8C8.5 26 9 25.3 9.8 25.1Z" fill="url(#mcLogRight)" />
      <ellipse cx="9.6" cy="26.5" rx="1.1" ry="1.4" transform="rotate(-15 9.6 26.5)" fill="#24130B" />
      <path d="M30.2 25.1L10.8 19.8C10 19.6 9.3 20.1 9.1 20.9C8.9 21.7 9.4 22.4 10.2 22.6L29.6 27.9C30.4 28.1 31.1 27.6 31.3 26.8C31.5 26 31 25.3 30.2 25.1Z" fill="url(#mcLogLeft)" />
      <ellipse cx="30.4" cy="26.5" rx="1.1" ry="1.4" transform="rotate(15 30.4 26.5)" fill="#24130B" />
      <circle cx="20" cy="22.8" r="1.2" fill="#FF9824" className="mini-coal-pulse" opacity="0.85" />
      <circle cx="17.8" cy="23.5" r="0.65" fill="#FF5A14" opacity="0.9" />
      <circle cx="22.3" cy="23.3" r="0.65" fill="#FFD26A" opacity="0.9" />
    </svg>
  );
}

export default function Navbar() {
  const mobile = resize(1024);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hoverIndex, setHoverIndex] = useState(-1);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });
  const dockRef = useRef(null);
  const itemRefs = useRef([]);

  const syncPill = useCallback((idx) => {
    const el = idx >= 0 ? itemRefs.current[idx] : null;
    const dock = dockRef.current;
    if (!el || !dock) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const dockRect = dock.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const innerWidth = dock.clientWidth;
    const rawLeft = elRect.left - dockRect.left - dock.clientLeft;
    const width = elRect.width;
    const left = Math.min(Math.max(0, rawLeft), Math.max(0, innerWidth - width));
    setPill((prev) =>
      prev.visible &&
      Math.abs(prev.left - left) < 0.5 &&
      Math.abs(prev.width - width) < 0.5
        ? prev
        : { left, width, visible: true }
    );
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      const sections = NAVBAR_ELEMENTS.map((item) => document.getElementById(item.id));
      if (!sections.some(Boolean)) return;

      const triggerY = window.scrollY + Math.min(window.innerHeight * 0.36, 300);
      // Use getBoundingClientRect() + scrollY so wrapped <Reveal> elements never
      // collapse offsetTop to 0 and lock the highlight onto the last section (FAQs).
      const tops = sections.map((el) =>
        el ? el.getBoundingClientRect().top + window.scrollY : Infinity
      );

      let nextIdx = -1;
      for (let i = 0; i < tops.length; i++) {
        if (triggerY >= tops[i]) nextIdx = i;
      }

      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActive();
      });
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const targetIndex = hoverIndex >= 0 ? hoverIndex : activeIndex;

  useEffect(() => {
    if (mobile) return;
    syncPill(targetIndex);
    const onResize = () => syncPill(targetIndex);
    window.addEventListener("resize", onResize);
    const ro = dockRef.current ? new ResizeObserver(onResize) : null;
    if (ro && dockRef.current) ro.observe(dockRef.current);
    document.fonts?.ready?.then(onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [targetIndex, mobile, syncPill]);

  return (
    <nav
      className={`fixed w-full top-0 left-0 z-50 h-28 px-20 max-xl:px-12 max-lg:px-6 items-center flex flex-row justify-between max-lg:text-[42px] text-white text-[20px] font-medium lg:border-b-[#23201F] lg:border-b-[0.5px]
        ${open ? "bg-[#0A0401]" : "bg-[#0A0401]/35 backdrop-blur-xl"}
        `}
    >
      <div className="h-full items-center flex">
        <AnimatedLogo height={32} width={142} alt="The Main logo" />
      </div>

      {!mobile ? (
        <div
          ref={dockRef}
          onMouseLeave={() => setHoverIndex(-1)}
          className="relative inline-flex items-center gap-1 rounded-full bg-[#110805]/80 border border-white/[0.08] p-1.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          {/* Gliding smoked-glass capsule with circulating molten conic-gradient rim */}
          <span
            aria-hidden="true"
            className="nav-active-capsule pointer-events-none absolute left-0 top-1.5 bottom-1.5 rounded-full transition-[transform,width,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${pill.width}px`,
              transform: `translate3d(${pill.left}px, 0, 0)`,
              opacity: pill.visible ? 1 : 0,
            }}
          >
            <span className="nav-active-bloom pointer-events-none absolute -bottom-2 left-1/2 h-3.5 w-[78%] rounded-full" />
            <MiniCampfire className="absolute -bottom-5 left-1/2 -translate-x-1/2" />
          </span>

          {NAVBAR_ELEMENTS.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isFocused = idx === targetIndex;

            return (
              <a
                key={item.name}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.link}
                aria-current={isActive ? "true" : undefined}
                onMouseEnter={() => setHoverIndex(idx)}
                className={`nav-fire-link relative z-10 inline-flex items-center justify-center rounded-full px-5 py-2 text-[16px] xl:text-[17px] whitespace-nowrap transition-opacity duration-300 ${
                  targetIndex >= 0 && !isFocused ? "opacity-60 hover:opacity-100" : "opacity-100"
                }`}
              >
                <span className={isFocused ? "nav-fire-label font-semibold" : "text-white/85"}>
                  {item.name}
                </span>
              </a>
            );
          })}
        </div>
      ) : (
        <>
          {!open ? (
            <Menu
              height={42}
              width={42}
              className="cursor-pointer"
              onClick={() => setOpen(!open)}
            />
          ) : (
            <X
              height={42}
              width={42}
              onClick={() => setOpen(!open)}
              className="cursor-pointer"
            />
          )}
          <div
            className={`flex flex-col gap-y-8 absolute items-center pt-12 justify-between top-28 bg-[#0A0401] right-0 w-full h-[calc(100vh-7rem)] pb-18 transition-opacity duration-250
      ${open ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none -translate-y-4"}`}
          >
            {NAVBAR_ELEMENTS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <a
                  key={item.name}
                  href={item.link}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className={`relative inline-flex items-center justify-center rounded-full px-9 py-2.5 text-[32px] transition-all duration-300 ${
                    isActive
                      ? "nav-active-capsule text-[#FFF8EC] font-semibold"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <>
                      <span
                        aria-hidden="true"
                        className="nav-active-bloom pointer-events-none absolute -bottom-2 left-1/2 h-4 w-[70%] rounded-full"
                      />
                      <MiniCampfire className="absolute -bottom-6 left-1/2 -translate-x-1/2 scale-115" />
                    </>
                  )}
                  <span className="relative z-10">{item.name}</span>
                </a>
              );
            })}
            <BurnRegisterLink
              href="/register"
              onClick={() => setOpen(false)}
              className="text-[24px] group bg-[#ED4009] cursor-pointer gap-x-4.5 rounded-[42px] pt-3.5 pb-3.5 pr-6 pl-8 flex flex-row text-center items-center text-white hover:bg-[#FF5722] transition-colors duration-300"
            >
              Register Now
              <ArrowUpRight
                height={30}
                width={30}
                strokeWidth={1.5}
                className="shrink-0 group-hover:rotate-45 transition-transform duration-350"
              />
            </BurnRegisterLink>
            <div className="h-40 w-40 bg-[#F06032] rounded-full absolute -left-25 top-100 blur-3xl opacity-80" />
          </div>
        </>
      )}

      <BurnRegisterLink
        href="/register"
        className="group cursor-pointer inline-flex items-center gap-2.5 rounded-full bg-[#ED4009] hover:bg-[#F06032] px-6 py-2.5 text-[16px] xl:text-[17px] font-medium text-white max-lg:hidden transition-colors duration-300 whitespace-nowrap"
      >
        <span>Register Now</span>
        <ArrowUpRight
          height={19}
          width={19}
          strokeWidth={2}
          className="shrink-0 text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45"
        />
      </BurnRegisterLink>
    </nav>
  );
}
