import Image from "next/image";
import BurnRegisterLink from "./BurnRegisterLink";
import HeroLogo3D from "./HeroLogo3D";
import SlingshotBall from "./SlingshotBall";
import HeroGameButton from "./HeroGameButton";

export default function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden flex items-center">
      {/* Dotted background */}
      <Image
        src="/dots.svg"
        alt=""
        fill
        priority
        className="object-cover pointer-events-none select-none opacity-90"
      />

      {/* Single shared 3D logo canvas (fixed pose, matching previous logo3d.png position) */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        <HeroLogo3D />
      </div>

      {/* ───────── Mobile layout: text centered well below the 3D logo ───────── */}
      <div className="relative z-10 w-full flex md:hidden flex-col items-center text-center px-6 pt-[48vh] pb-20">
        <div className="max-w-md flex flex-col items-center">
          <p className="text-[#B4B0AF] text-base leading-relaxed mb-4">
            THE MAIN is a 3-day hackathon where students and tech
            enthusiasts collaborate to solve real-world problems, build
            innovative solutions, and present their ideas to a jury.
          </p>
          <p className="text-[#B4B0AF] text-base mb-8">
            25-27/06/2026 - ESI Algiers, Oued Smar
          </p>
          <div className="flex items-center justify-center gap-3">
            <BurnRegisterLink
              href="/register"
              className="group inline-flex items-center gap-4 rounded-full bg-[#ED4009] hover:bg-[#F06032] text-white font-medium text-base px-7 py-3.5 transition-colors"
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
            </BurnRegisterLink>
            <SlingshotBall href="/register" />
          </div>
          <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-[#B4B0AF]/55">
            Tap ball to light · Pull to throw
          </p>
        </div>
      </div>

      {/* Mobile expand button tucked neatly under the navbar right side */}
      <div className="absolute right-5 top-[128px] z-20 md:hidden">
        <HeroGameButton />
      </div>

      {/* ───────── md+ layout: sleek open hero copy clear of the 3D logo ───────── */}
      <div className="hidden md:flex relative z-10 w-full max-w-7xl mx-auto px-10 lg:px-12 items-end justify-between mt-[24vh] lg:mt-[26vh]">
        <div className="max-w-md">
          <p className="text-[#B4B0AF] text-lg leading-relaxed mb-4">
            THE MAIN is a 3-day hackathon where <br /> students and tech
            enthusiasts collaborate to <br /> solve real-world problems, build
            innovative <br /> solutions, and present their ideas to a jury.
          </p>
          <p className="text-[#B4B0AF] text-lg mb-8">
            25-27/06/2026 - ESI Algiers, Oued Smar
          </p>
          <div className="flex items-center gap-4">
            <BurnRegisterLink
              href="/register"
              className="group inline-flex items-center gap-4 rounded-full bg-[#ED4009] hover:bg-[#F06032] text-white font-medium text-[24px] px-7 py-3.5 transition-colors"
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
            </BurnRegisterLink>
            <SlingshotBall href="/register" />
          </div>
          <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-[#B4B0AF]/50">
            Click ball to light · Pull to throw
          </p>
        </div>

        {/* Desktop expand button aligned with the hero action row under the 3D logo */}
        <div className="pb-12">
          <HeroGameButton />
        </div>
      </div>
    </section>
  );
}
