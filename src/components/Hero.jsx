import Image from "next/image";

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

      {/* ───────── Mobile layout: logo on top, text centered below, stacked ───────── */}
      <div className="relative z-10 w-full flex md:hidden flex-col items-center text-center px-6 py-20 gap-8">
        <Image
          src="/logo3d.png"
          alt="THE MAIN 3D logo"
          width={1000}
          height={900}
          priority
          className="w-full max-w-sm h-auto object-contain"
        />

        <div className="max-w-md flex flex-col items-center">
          <p className="text-[#B4B0AF] text-base leading-relaxed mb-4">
            THE MAIN is a 3-day hackathon where students and tech
            enthusiasts collaborate to solve real-world problems, build
            innovative solutions, and present their ideas to a jury.
          </p>
          <p className="text-[#B4B0AF] text-base mb-8">
            25-27/06/2026 - ESI Algiers, Oued Smar
          </p>
          <a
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
          </a>
        </div>
      </div>

      {/* ───────── md+ layout: overlaid logo with text positioned lower ───────── */}
      <div className="hidden md:block absolute inset-y-0 right-0 left-8 lg:left-12 items-center justify-end overflow-hidden md:flex">
        <Image
          src="/logo3d.png"
          alt="THE MAIN 3D logo"
          width={1000}
          height={900}
          priority
          className="w-full h-auto object-contain"
        />
      </div>

      <div className="hidden md:block relative z-10 w-full max-w-7xl mx-auto px-10 lg:px-12">
        <div className="max-w-md mt-[42vh] lg:mt-[46vh]">
          <p className="text-[#B4B0AF] text-lg leading-relaxed mb-4">
            THE MAIN is a 3-day hackathon where <br /> students and tech
            enthusiasts collaborate to <br />solve real-world problems, build
            innovative <br /> solutions, and present their ideas to a jury.
          </p>
          <p className="text-[#B4B0AF] text-lg mb-8">
            25-27/06/2026 - ESI Algiers, Oued Smar
          </p>
          <a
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
          </a>
        </div>
      </div>
    </section>
  );
}