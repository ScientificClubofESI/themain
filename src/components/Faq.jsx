"use client";

import { useState } from "react";

const QUESTIONS = [
  {
    question: "What is THE MAIN event ?",
    answer:
      "THE MAIN is a three-day hackathon where participants work in teams to solve real-world challenges through innovative technological solutions. Throughout the event, teams receive guidance from mentors and present their projects to a qualified jury.",
  },
  {
    question: "Who can participate in THE MAIN?",
    answer:
      "THE MAIN is open to students and technology enthusiasts who are passionate about innovation, problem-solving, and teamwork.",
  },
  {
    question: "Where and when will THE MAIN take place?",
    answer:
      "THE MAIN will take place on June 25th, 26th, and 27th, 2026 at the National Higher School of Computer Science (ESI), Algiers.",
  },
  {
    question: "How many members can a team have?",
    answer:
      "Each team must consist of 4 participants. Participants are required to register as a team.",
  },
];

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="FAQs"
      className="relative bg-transparent py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-12 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="h-px w-8 bg-gradient-to-r from-[#ED4009] to-[#FFAE38]" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFAE38]">
                05
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5ECE2]">
              FAQs
            </h2>
          </div>

          <span className="font-mono text-xs sm:text-sm tracking-widest text-white/40 tabular-nums pb-1">
            {openIndex >= 0 ? String(openIndex + 1).padStart(2, "0") : "00"} /{" "}
            {String(QUESTIONS.length).padStart(2, "0")}
          </span>
        </div>

        {/* Hairline focus-rail exclusive accordion */}
        <div className="border-t border-white/[0.1]">
          {QUESTIONS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="relative border-b border-white/[0.1] transition-colors duration-300"
              >
                {/* Left vertical glowing ember bar */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[2px] origin-top transition-all duration-300 ${
                    isOpen
                      ? "opacity-100 scale-y-100 bg-gradient-to-b from-[#FFAE38] via-[#ED4009] to-transparent shadow-[0_0_12px_rgba(237,64,9,0.75)]"
                      : "opacity-0 scale-y-0"
                  }`}
                />

                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="group w-full flex items-center justify-between gap-6 py-6 sm:py-7 pl-4 sm:pl-6 pr-2 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span
                      className={`font-mono text-xs tracking-widest tabular-nums shrink-0 transition-colors duration-300 ${
                        isOpen ? "text-[#FFAE38]" : "text-white/30 group-hover:text-white/55"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`text-lg sm:text-xl lg:text-[22px] font-semibold leading-snug tracking-tight transition-colors duration-300 ${
                        isOpen ? "text-white" : "text-[#F5ECE2]/80 group-hover:text-white"
                      }`}
                    >
                      {item.question}
                    </span>
                  </div>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? "border-[#ED4009]/60 bg-[#ED4009]/15 text-[#FFAE38] rotate-45"
                        : "border-white/12 bg-white/[0.03] text-white/60 group-hover:border-white/30 group-hover:text-white"
                    }`}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M8 2.5V13.5M2.5 8H13.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>

                <div className="faq-answer-grid" data-open={isOpen ? "true" : "false"}>
                  <div className="faq-answer-inner">
                    <p className="pl-12 sm:pl-[68px] pr-6 sm:pr-14 pb-7 text-sm sm:text-base leading-relaxed text-white/65">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
