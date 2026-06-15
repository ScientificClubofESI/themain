"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function CurtainReveal({ children }) {
  const [phase, setPhase] = useState("cover");
  // cover → reveal (panels slide + logo grows) → fade (dark bg fades) → done

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("reveal"), 900);
    const t2 = setTimeout(() => setPhase("fade"),   2100);
    const t3 = setTimeout(() => setPhase("done"),   3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  if (phase === "done") return <>{children}</>;

  return (
    <>
      {children}

      <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">

        {/* 1. Dark background — fades out to reveal page */}
        <div
          className="absolute inset-0 bg-black transition-opacity duration-700 ease-in-out"
          style={{ opacity: phase === "fade" ? 0 : 1 }}
        />

        {/* 2. Growing logo — sits behind the panels, revealed as they slide away.
               Starts invisible + small, zooms in dramatically as panels open. */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transition: "transform 1.1s cubic-bezier(0.33, 1, 0.68, 1), opacity 0.4s ease",
            opacity: phase === "cover" ? 0 : phase === "fade" ? 0 : 1,
            transform:
              phase === "cover"  ? "scale(0.55)" :
              phase === "reveal" ? "scale(2.2)"  :
              "scale(2.5)",
          }}
        >
          <Image src="/logo.svg" alt="The Main logo" width={200} height={100} priority />
        </div>

        {/* 3. Top-right panel — diagonal bottom edge, slides top-right */}
        <div
          className="absolute inset-0 bg-[#ED4009]"
          style={{
            clipPath: "polygon(0% 0%, 100% 0%, 100% 57%, 0% 43%)",
            transition: "transform 1s cubic-bezier(0.76, 0, 0.24, 1)",
            transform: phase !== "cover" ? "translate(105%, -105%)" : "translate(0%, 0%)",
          }}
        />

        {/* 4. Bottom-left panel — diagonal top edge, slides bottom-left */}
        <div
          className="absolute inset-0 bg-[#ED4009]"
          style={{
            clipPath: "polygon(0% 43%, 100% 57%, 100% 100%, 0% 100%)",
            transition: "transform 1s cubic-bezier(0.76, 0, 0.24, 1)",
            transform: phase !== "cover" ? "translate(-105%, 105%)" : "translate(0%, 0%)",
          }}
        />

        {/* 5. Small logo on top of the red panels during "cover" phase */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-in-out"
          style={{ opacity: phase === "cover" ? 1 : 0 }}
        >
          <Image src="/logo.svg" alt="The Main logo" width={130} height={65} priority />
        </div>

      </div>
    </>
  );
}