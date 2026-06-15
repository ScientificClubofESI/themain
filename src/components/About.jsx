'use client';

import { useState, useEffect, useRef } from 'react';

const IMAGES = [
  '/Frame13.png',
  '/Frame14.png',
  '/Frame15.png',
  '/Frame16.png',
];

const INTERVAL_MS = 2000;

const TEXT_LINES = [
  "The CSE is one of Algeria's largest scientific",
  "clubs. Active since 2008, it aims to provide",
  "innovative content through hackathons,",
  "workshops, training, and social media,",
  "fostering a dynamic and engaging learning",
  "environment for all passionate about",
  "technology and innovation.",
];


const LINE_GROUPS = [0, null, 1, 2, 3, null, 4, 5];    //group different words of the lines

const TOTAL_GROUPS = 6;

const base_brightness = 0.3;
const rate_brightness = 0.2;

export default function About() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [brightness, setBrightness] = useState(0.3);
  const [activeGroup, setActiveGroup] = useState(-1);
  const sectionRef = useRef(null);

  const groupStyle = (group) => ({
    color: group <= activeGroup ? '#ffffff' : '#57514E',
    transition: 'color 0.5s ease-out',
  });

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

  return (
    <section
      ref={sectionRef}
      className="w-full bg-[#0A0401] flex justify-center items-center py-16 px-4 box-border"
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

        {/* Text content */}
        <div className="relative z-20 flex flex-col items-center text-center px-12 py-20 gap-7">

          <span className="block font-sans text-xl font-normal tracking-widest text-white/70">
            About CSE
          </span>

          <p className="m-0 font-sans text-[clamp(1.3rem,2.2vw,1.8375rem)] font-normal leading-relaxed tracking-widest uppercase max-w-[900px]">
            {TEXT_LINES.map((line, i) => {

              // Line 1: "clubs." -> group 0, rest -> group 1
              if (i === 1) {
                return (
                  <span key={i} className="block">
                    <span style={groupStyle(0)}>clubs. </span>
                    <span style={groupStyle(1)}>Active since 2008, it aims to provide</span>
                  </span>
                );
              }

              // Line 5: "environment" -> group 3, rest -> group 4
              if (i === 5) {
                return (
                  <span key={i} className="block">
                    <span style={groupStyle(3)}>environment </span>
                    <span style={groupStyle(4)}>for all passionate about</span>
                  </span>
                );
              }

              // Normal lines, single group
              return (
                <span key={i} className="block" style={groupStyle(LINE_GROUPS[i])}>
                  {line}
                </span>
              );
            })}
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