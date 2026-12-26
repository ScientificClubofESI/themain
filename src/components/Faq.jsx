"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { FAQS } from "@/data/eventData";
import { EASE_OUT_EXPO, Reveal } from "@/components/MotionPrimitives";

function FaqItem({ index, question, answer, isOpen, onToggle }) {
  const panelId = `faq-panel-${index}`;
  return (
    <div className="relative group">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-6 py-7 md:py-9 text-left cursor-pointer"
      >
        <div className="flex items-baseline gap-4 sm:gap-7">
          <span
            className={`font-mono text-xs sm:text-sm tracking-[0.16em] transition-colors duration-300 ${
              isOpen
                ? "text-[#ED4009]"
                : "text-white/35 group-hover:text-[#FF8A4D]"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span
            className={`font-display text-xl sm:text-2xl md:text-[32px] font-medium leading-snug tracking-tight transition-colors duration-300 ${
              isOpen
                ? "text-white"
                : "text-white/85 group-hover:text-white"
            }`}
          >
            {question}
          </span>
        </div>

        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
          className={`flex-shrink-0 flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full border transition-colors duration-300 ${
            isOpen
              ? "bg-[#ED4009] border-[#ED4009] text-white shadow-[0_0_24px_rgba(237,64,9,0.5)]"
              : "bg-white/[0.03] border-white/[0.12] text-white/60 group-hover:border-[#ED4009]/60 group-hover:text-white"
          }`}
        >
          <Plus className="w-5 h-5 md:w-6 md:h-6" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <p className="pb-8 pl-9 sm:pl-14 pr-4 md:pr-20 text-base md:text-lg leading-relaxed text-[#A59D99] max-w-4xl">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Base divider + animated orange sweep */}
      <div className="relative h-px w-full bg-white/[0.1] overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#ED4009] to-[#FF8A4D]"
          initial={false}
          animate={{ width: isOpen ? "100%" : "0%" }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        />
      </div>
    </div>
  );
}

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="FAQs"
      className="relative bg-[#0A0401] py-24 md:py-32 px-6 md:px-12 lg:px-16 overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-[1200px] mx-auto">
        <Reveal className="mb-12 md:mb-16">
          <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A4D] mb-3">
            <span className="h-[1px] w-7 bg-[#ED4009]" />
            Got Questions?
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white">
            Frequently Asked <span className="text-[#ED4009]">Questions</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="w-full border-t border-white/[0.1]">
          {FAQS.map((item, index) => (
            <FaqItem
              key={item.question}
              index={index}
              question={item.question}
              answer={item.answer}
              isOpen={openIndex === index}
              onToggle={() =>
                setOpenIndex((prev) => (prev === index ? -1 : index))
              }
            />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
