"use client";

import { useState } from "react";
import LogoGameModal from "./LogoGameModal";

export default function HeroGameButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Expand logo demolition game"
        title="Expand logo game"
        className="group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#160C08]/75 text-white/80 backdrop-blur-md hover:border-[#ED4009]/70 hover:bg-[#22100A] hover:text-white hover:shadow-[0_0_20px_-4px_rgba(237,64,9,0.7)] transition-all duration-300 cursor-pointer"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="overflow-visible"
        >
          {/* Top-right diagonal arrow head (no tail, 45°) */}
          <path
            d="M12.5 5.5H18.5V11.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
          {/* Bottom-left diagonal arrow head (no tail, 45°) */}
          <path
            d="M11.5 18.5H5.5V12.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
          />
        </svg>
      </button>

      {open && <LogoGameModal onClose={() => setOpen(false)} />}
    </>
  );
}
