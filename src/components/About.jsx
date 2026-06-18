'use client';

import { useState, useEffect, useRef } from 'react';

const IMAGES = [
  '/Frame13.png',
  '/Frame14.png',
  '/Frame15.png',
  '/Frame16.png',
];

const INTERVAL_MS = 2000;

// ---- DESKTOP layout ----
const TEXT_LINES_DESKTOP = [
  "The CSE is one of Algeria's largest scientific", // 0
  "clubs. Active since 2008, it aims to provide",   // 1 -> split: clubs.(g0) + rest(g1)
  "innovative content through hackathons,",         // 2 -> g1
  "workshops, training, and social media,",         // 3 -> g2
  "fostering a dynamic and engaging learning",      // 4 -> g3
  "environment for all passionate about",           // 5 -> split: environment(g3) + rest(g4)
  "technology and innovation.",                     // 6 -> g4
];
// group per line; null = handled by a manual split below
const LINE_GROUPS_DESKTOP = [0, null, 1, 2, 3, null, 4];

// ---- MOBILE layout ----
const TEXT_LINES_MOBILE = [
  "The CSE is one of",                 // 0 -> g0
  "Algeria's largest",                 // 1 -> g0
  "scientific clubs.",                 // 2 -> g0
  "Active since 2008, it",             // 3 -> g1
  "aims to provide",                   // 4 -> g1
  "innovative content",                // 5 -> g1
  "through hackathons.",               // 6 -> g1
  "Workshops, training,",              // 7 -> g2
  "and social media,",                 // 8 -> g2
  "fostering a dynamic",               // 9 -> g3
  "and engaging",                      // 10 -> g3
  "learning environment",              // 11 -> g3
  "for all passionate",                // 12 -> g4
  "about technology",                  // 13 -> g4
  "and innovation.",                   // 14 -> g4
];
const LINE_GROUPS_MOBILE = [0,0,0, 1,1,1,1, 2,2, 3,3,3, 4,4,4];

const TOTAL_GROUPS = 5;

const base_brightness = 0.3;
const rate_brightness = 0.2;

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [brightness, setBrightness] = useState(0.3);
  const [activeGroup, setActiveGroup] = useState(-1);
  const [isMobile, setIsMobile] = useState(false);
  const sectionRef = useRef(null);

  const groupStyle = (group) => ({
    color: group <= activeGroup ? '#ffffff' : '#57514E',
    transition: 'color 0.5s ease-out',
  });

  // Detect screen size (sm breakpoint = 640px)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % IMAGES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  // Scroll: brightness + group highlight
  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const progress = Math.min(
        Math.max((windowHeight - rect.top) / (windowHeight + rect.height), 0),
        1
      );

      setBrightness(base_brightness + rate_brightness * 3);

      // Groups highlight: start at 20% progress, finish by 50%
      const groupProgress = Math.min(
        Math.max((progress - 0.2) / 0.3, 0),
        1
      );
      setActiveGroup(Math.floor(groupProgress * TOTAL_GROUPS) - 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pick the active layout
  const TEXT_LINES = isMobile ? TEXT_LINES_MOBILE : TEXT_LINES_DESKTOP;
  const LINE_GROUPS = isMobile ? LINE_GROUPS_MOBILE : LINE_GROUPS_DESKTOP;

  const renderLine = (line, i) => {
    // Desktop-only manual splits
    if (!isMobile && i === 1) {
      return (
        <span key={i} className="block">
          <span style={groupStyle(0)}>clubs. </span>
          <span style={groupStyle(1)}>Active since 2008, it aims to provide</span>
        </span>
      );
    }
    if (!isMobile && i === 5) {
      return (
        <span key={i} className="block">
          <span style={groupStyle(3)}>environment </span>
          <span style={groupStyle(4)}>for all passionate about</span>
        </span>
      );
    }
    return (
      <span key={i} className="block" style={groupStyle(LINE_GROUPS[i])}>
        {line}
      </span>
    );
  };

  return (
    <section
      id="About"
      ref={sectionRef}
      className="w-full bg-[#0A0401] flex justify-center items-center py-16 px-4 box-border overflow-hidden"
    >
      <div className="relative w-full max-w-[1400px] min-h-[102vh] flex flex-col justify-center overflow-visible">

        {/* Crossfading background layers */}
        {IMAGES.map((src, i) => (
          <div
            key={src}
            className="absolute inset-0 bg-cover bg-top z-0"
            style={{
              backgroundImage: `url(${src})`,
              opacity: i === currentIndex ? 1 : 0,
              filter: `brightness(${brightness})`,
              transition: 'opacity 0.7s ease-in-out, filter 0.3s ease-out',
            }}
          />
        ))}

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-[rgba(14,6,1,0.02)] z-10" />

        {/* Decorative blur - top left */}
        <div className="absolute top-0 left-0 h-54.5 w-54.5 bg-[#F06032] rounded-full blur-3xl opacity-40 mt-15 -ml-25 max-lg:-ml-40 z-10"></div>

        {/* Decorative blur - bottom right */}
        <div className="absolute bottom-0 right-0 h-54.5 w-54.5 bg-[#F06032] rounded-full blur-3xl opacity-40 mb-15 -mr-30 max-lg:-mr-40 z-10"></div>

        {/* Text content */}
        <div className="relative z-20 flex flex-col items-center text-center px-12 py-20 gap-7">

          <span className="block font-sans text-xl font-normal tracking-widest text-white/70">
            About CSE
          </span>

          <p className="m-0 font-sans text-[clamp(1.3rem,2.2vw,1.8375rem)] font-normal leading-relaxed tracking-widest uppercase max-w-[900px]">
            {TEXT_LINES.map((line, i) => renderLine(line, i))}
          </p>

        </div>

        {/* Orange decorative parallelogram */}
        <div
          className="absolute bottom-[-30px] left-1/2 w-[320px] h-[90px] bg-[#ED4009] z-30"
          style={{
            transform: 'translateX(-160px) skewX(25deg)',
            clipPath: 'polygon(0% 35%, 100% 0%, 93% 100%, 3% 88%)',
          }}
          aria-hidden="true"
        />

      </div>
    </section>
  );
}