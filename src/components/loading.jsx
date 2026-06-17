"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function CurtainReveal({ children }) {
  const [phase, setPhase] = useState("cover");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("reveal"), 900);
    const t2 = setTimeout(() => setPhase("fade"),   2100);
    const t3 = setTimeout(() => setPhase("done"),   3000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (phase === "done") return <>{children}</>;

  const animating = phase === "reveal" || phase === "fade";

  return (
    <>
      <style>{`
        @keyframes slideTopRight {
          from {
            clip-path: polygon(35% 0%, 100% 0%, 100% 100%, 65% 100%);
            transform: translate3d(0, 0, 0);
          }
          to {
            clip-path: polygon(35% 0%, 100% 0%, 100% 100%, 65% 100%);
            transform: translate3d(0, -90%, 0);
          }
        }
        @keyframes slideBotLeft {
          from {
            clip-path: polygon(0% 0%, 35% 0%, 65% 100%, 0% 100%);
            transform: translate3d(0, 0, 0);
          }
          to {
            clip-path: polygon(0% 0%, 35% 0%, 65% 100%, 0% 100%);
            transform: translate3d(0, 90%, 0);
          }
        }
      `}</style>

      {children}

      <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">

        <div
          className="absolute inset-0 bg-black"
          style={{
            opacity: phase === "fade" ? 0 : 1,
            transition: phase === "fade" ? "opacity 0.7s ease" : "none",
          }}
        />

        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            opacity: phase === "cover" ? 0 : phase === "fade" ? 0 : 1,
            transform:
              phase === "cover"  ? "scale(0.55)" :
              phase === "reveal" ? "scale(2.2)"  :
                                   "scale(2.5)",
            transition: "transform 1.1s cubic-bezier(0.33, 1, 0.68, 1), opacity 0.4s ease",
            willChange: "transform, opacity",
          }}
        >
          <Image src="/Logo.svg" alt="The Main logo" width={200} height={100} priority style={{ height: 'auto' }} />
        </div>

        {/* Top-right panel — diagonal shape, slides UP + RIGHT */}
        <div
          className="absolute inset-0 bg-[#ED4009]"
          style={animating ? {
            animation: "slideTopRight 1s cubic-bezier(0.76, 0, 0.24, 1) forwards",
            willChange: "transform, clip-path",
            opacity: phase === "fade" ? 0 : 1,
            transition: phase === "fade" ? "opacity 0.7s ease" : "none",
          } : {
            clipPath: "polygon(35% 0%, 100% 0%, 100% 100%, 65% 100%)",
          }}
        />

        {/* Bottom-left panel — diagonal shape, slides DOWN + LEFT */}
        <div
          className="absolute inset-0 bg-[#ED4009]"
          style={animating ? {
            animation: "slideBotLeft 1s cubic-bezier(0.76, 0, 0.24, 1) forwards",
            willChange: "transform, clip-path",
            opacity: phase === "fade" ? 0 : 1,
            transition: phase === "fade" ? "opacity 0.7s ease" : "none",
          } : {
            clipPath: "polygon(0% 0%, 35% 0%, 65% 100%, 0% 100%)",
          }}
        />

      </div>
    </>
  );
}