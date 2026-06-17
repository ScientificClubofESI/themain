"use client";

import { useState } from "react";

export default function Mentors() {
  const mentors = Array(12).fill({
    name: "FirstNameLastName",
    education: "5th year intelligent Systems and Data student at ESI",
    image: "/person.png"
  });

  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <section id="Mentors" className="min-h-screen flex items-center justify-center flex-col bg-[#080808] py-16 w-full overflow-hidden">
      <h2 className="text-[#817B79] text-3xl md:text-4xl font-medium mb-16">Mentors</h2>
      <div
        className="flex overflow-x-auto gap-5 pb-8 w-full px-8 md:px-16 scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch"
        }}
      >
        {mentors.map((mentor, index) => {
          const isActive = activeIndex === index;
          return (
            <div
              key={index}
              onClick={() => setActiveIndex(isActive ? null : index)}
              className={`flex-shrink-0 relative group w-[280px] h-[430px] md:w-[360px] md:h-[520px] rounded-[20px] md:rounded-[24px] overflow-hidden bg-[#141414] border cursor-pointer snap-center transition-all duration-500 ${
                isActive ? "border-white/[0.12]" : "border-white/[0.05] md:hover:border-white/[0.12]"
              }`}
            >
              {/* Background Hover/Active Gradient */}
              <div 
                className={`absolute inset-0 transition-opacity duration-500 ease-out z-0 ${
                  isActive ? "opacity-100" : "opacity-0 md:group-hover:opacity-100"
                }`}
                style={{
                  background: "linear-gradient(to bottom, #8C4E3E 0%, #3E2018 50%, #120A08 100%)"
                }}
              />

              {/* Grayscale to Colored Image with fading mask */}
              <img
                src={mentor.image}
                alt={mentor.name}
                className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[62%] object-cover object-top transition-all duration-700 ease-out z-0 ${
                  isActive 
                    ? "grayscale-0 scale-[1.03]" 
                    : "grayscale scale-100 md:group-hover:grayscale-0 md:group-hover:scale-[1.03]"
                }`}
                style={{
                  WebkitMaskImage: "linear-gradient(to top, black 70%, transparent 100%)",
                  maskImage: "linear-gradient(to top, black 70%, transparent 100%)",
                }}
              />

              {/* Info overlay fading in on hover/click at the top */}
              <div 
                className={`absolute top-0 left-0 right-0 pt-8 md:pt-12 px-4 md:px-5 z-10 flex flex-col items-center text-center transition-all duration-500 ease-out ${
                  isActive 
                    ? "opacity-100 translate-y-0" 
                    : "opacity-0 translate-y-[-10px] md:group-hover:opacity-100 md:group-hover:translate-y-0"
                }`}
              >
                <h3 className="text-white text-lg md:text-xl font-bold tracking-tight leading-snug">
                  {mentor.name}
                </h3>
                <p className="text-neutral-200 text-[11px] md:text-[13px] mt-2 md:mt-4 px-1 md:px-2 leading-relaxed font-medium">
                  {mentor.education}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}