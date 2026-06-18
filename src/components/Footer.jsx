"use client";
 
import React from "react";
import Image from "next/image";



 
const ArrowUpRight = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3 13L13 3M13 3H5M13 3V11"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
 
const ArrowUp = () => (
  <svg width="26" height="26" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 15V3M9 3L3 9M9 3l6 6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);



const socialLinks = [
  { label: "Facebook",  href: "https://www.facebook.com/club.scientifique.esi/" },
  { label: "Instagram", href: "https://www.instagram.com/cse.club/" },
  { label: "LinkedIn",  href: "https://www.linkedin.com/company/cse-club/" },
  { label: "Youtube",   href: "https://www.youtube.com/channel/UCHgeF6ELJW0Pt1vYoAomCig" },
];
 
const contactLinks = [
  { label: "cse.club",   href: "https://cse.club" },
  { label: "cse@esi.dz", href: "mailto:cse@esi.dz" },
];

 

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  return (
    
    <footer className="bg-[#0A0401] text-white  px-6 pt-8 pb-7 md:px-28 md:pt-16 md:pb-8">
 
      
      <div className="flex items-center justify-between mb-10">
          <a
            href="/register"
            className="group inline-flex items-center gap-4 rounded-full bg-[#23201F] hover:bg-[#F06032] text-white  text-base md:text-[24px] px-7 py-3.5 transition-colors"
          >
            Register Now
            <span className="relative w-5 h-5 inline-block overflow-hidden">
              <Image
                src="/arrow1.svg"
                alt=""
                width={20}
                height={20}
                className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] rotate-0 group-hover:rotate-45"
              />
            </span>
          </a>
 
        <button
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="flex items-center justify-center w-18 h-18 bg-white/[0.12] hover:bg-[#F06032] transition-colors rounded-full shrink-0"
        >
          <ArrowUp />
        </button>
      </div>
 
      
      <div className="flex flex-col items-center text-center gap-10 md:flex-row md:items-end md:justify-between md:text-left mb-10">
 
        {/* Headline */}
        <h2 className="text-[clamp(45px,7.9vw,55px)] md:text-[clamp(75px,7.9vw,80px)] font-medium md:leading-[1.5] tracking-tight">
          Where Challenges<br />
          Find <span className="text-[#E8470A]">Solutions</span>
        </h2>
 
        {/* Contact block */}
        <div className="flex flex-col items-center md:items-end shrink-0">
          {/* Logos */}
          <div className="flex items-center gap-3 mb-4">
            
            <Image
              src="/Vector.svg"
              alt="The main"
              width={120}
              height={120}
            />
            <Image
              src="/Simple.svg"
              alt="CSE logo"
              width={120}
              height={120}
            />
          </div>
 
          {/* Get in touch */}
          <p className="text-[30px] font-medium mb-3">Get in touch</p>
 
          {/* Social links */}
          <div className="flex flex-wrap justify-center md:justify-end gap-4 mb-1.5">
            {socialLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/50 hover:text-white transition-colors text-sm md:text-md"
              >
                {l.label}
              </a>
            ))}
          </div>
 
          {/* Contact links */}
          <div className="flex flex-wrap justify-center md:justify-end gap-4">
            {contactLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-white/50 hover:text-white transition-colors text-sm md:text-md"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
 
      {/* ── Copyright ──*/}
      <p className="text-center text-white/35 text-sm md:text-lg border-t border-white/[0.07] pt-6">
        Copyright © 2026 Club Scientifique de l&rsquo;ESI. All Rights Reserved.
      </p>

    </footer>
  );
}
