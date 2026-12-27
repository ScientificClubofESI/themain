"use client";

import { useState } from "react";

// Original agenda entries preserved exactly as provided in the repository
const AGENDA_DAYS = [
  {
    day: "day 01",
    date: "25 Jun",
    details: [
      { detail: "check in", time: "4 PM - 6 PM" },
      { detail: "opening ceremony & ice breaking", time: "4 PM - 6 PM" },
      { detail: "let the hack begin", time: "4 PM - 6 PM" },
      { detail: "Dinner break", time: "4 PM - 6 PM" },
    ],
  },
  {
    day: "day 02",
    date: "26 Jun",
    details: [
      { detail: "midnight break", time: "2AM" },
      { detail: "breakfast", time: "7 PM - 8 PM" },
      { detail: "lunch break", time: "12 PM - 3 PM" },
      { detail: "coffe break", time: "5 PM - 6 PM" },
      { detail: "dinner break", time: "9 PM - 10PM" },
    ],
  },
  {
    day: "day 03",
    date: "27 Jun",
    details: [
      { detail: "midnight break", time: "4AM" },
      { detail: "break fast", time: "7 PM - 8 PM" },
      { detail: "submissions", time: "10AM" },
      { detail: "presentations", time: "11AM - 12PM" },
      { detail: "lunch break", time: "12:30pM - 2PM" },
      { detail: "lunch break 1", time: "12:30pM - 2PM" },
      { detail: "lunch break 2", time: "12:30pM - 2PM" },
    ],
  },
];

export default function Agenda() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = AGENDA_DAYS[selectedIndex];
  const dayNum = String(selectedIndex + 1).padStart(2, "0");

  return (
    <section
      id="Agenda"
      className="relative bg-transparent py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {/* Faint oversized day numeral backdrop */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(14rem,34vw,30rem)] font-black leading-none tracking-tighter text-white/[0.025] tabular-nums"
      >
        {dayNum}
      </span>

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Heading + Centered Segmented Pill Dock */}
        <div className="flex flex-col items-center text-center gap-8 mb-16">
          <div>
            <div className="inline-flex items-center gap-3 mb-3">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#ED4009]" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFAE38]">
                03
              </span>
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#ED4009]" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold capitalize tracking-tight text-[#F5ECE2]">
              agenda
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Agenda days"
            className="relative inline-grid grid-cols-3 rounded-full border border-white/[0.1] bg-[#120A07]/85 backdrop-blur-md p-1.5 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.8)]"
          >
            {/* Sliding molten capsule indicator */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-12px)/3)] rounded-full bg-gradient-to-r from-[#ED4009] to-[#FF6A1A] shadow-[0_0_24px_-4px_rgba(237,64,9,0.75)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${selectedIndex * 100}%)` }}
            />

            {AGENDA_DAYS.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.day}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative z-10 rounded-full px-5 sm:px-8 py-2.5 text-center transition-colors duration-200 cursor-pointer ${
                    active ? "text-white" : "text-white/55 hover:text-white/85"
                  }`}
                >
                  <span className="block text-xs sm:text-sm font-semibold capitalize leading-tight whitespace-nowrap">
                    {item.day}
                  </span>
                  <span
                    className={`block text-[10px] uppercase tracking-wider mt-0.5 tabular-nums whitespace-nowrap ${
                      active ? "text-white/85" : "text-white/35"
                    }`}
                  >
                    {item.date}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center-spine alternating timeline */}
        <ol key={current.day} className="relative space-y-6">
          <span
            aria-hidden="true"
            className="absolute top-3 bottom-3 left-4 md:left-1/2 md:-translate-x-px w-px bg-gradient-to-b from-transparent via-[#ED4009]/65 to-transparent"
          />

          {current.details.map((entry, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <li
                key={`${current.day}-${entry.detail}`}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="agenda-item-in relative grid grid-cols-1 md:grid-cols-2 items-center"
              >
                {/* Glowing ember node dot */}
                <span
                  aria-hidden="true"
                  className="absolute left-4 md:left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#FFAE38] ring-4 ring-[#0A0401] shadow-[0_0_16px_rgba(237,64,9,0.9)] z-10"
                />

                <div
                  className={`pl-11 md:pl-0 ${
                    isLeft
                      ? "md:col-start-1 md:pr-11 md:text-right"
                      : "md:col-start-2 md:pl-11 md:text-left"
                  }`}
                >
                  <div className="group inline-flex flex-col w-full rounded-[18px] border border-white/[0.08] bg-[#120A07]/75 backdrop-blur-md hover:border-[#ED4009]/40 hover:bg-[#190D08]/85 px-6 py-4 transition-all duration-300">
                    <time className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#FFAE38] tabular-nums">
                      {entry.time}
                    </time>
                    <p className="text-base sm:text-lg font-semibold capitalize text-[#F5ECE2] mt-1 group-hover:text-white transition-colors">
                      {entry.detail}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
