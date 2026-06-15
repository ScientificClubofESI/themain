"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

function resize(breakpoint) {
  const [mobile, setMobile] = useState(false);
  const checkwidth = () => {
    setMobile(window.innerWidth < breakpoint);
  };
  useEffect(() => {
    checkwidth(); 
    window.addEventListener("resize", checkwidth);
    return () => window.removeEventListener("resize", checkwidth);
  }, [breakpoint]);
  return mobile;
}

export default function Sponsors() {
  const toggle = resize(768);
  return (
    <section id="Sponsor" className=" h-175 max-sm:h-120 pt-26.5 max-sm:pt-19.5 text-center bg-[#0A0401] overflow-hidden  ">
      <h1 className="text-[24px] font-medium text-[#817B79] ">Our Sponsor</h1>

      <div className=" flex md:justify-between max-md:items-center max-md:justify-center pt-37.75 max-sm:pt-20">
        {!toggle && (
          <div className="h-54.5 w-54.5 bg-[#F06032] rounded-full -mt-15 blur-3xl max-lg:-ml-40 opacity-25 -ml-25 "></div>
        )}

       
          <Image
            src="/mobilis.svg" 
            width={618}
            height={146}
            alt="Mobilis"
            className="max-sm:w-125  max-phone:w-70 max-phone:h-17.5"
          />
        

        {!toggle && (
          <div className="h-54.5 w-54.5 bg-[#F06032] rounded-full  blur-3xl max-lg:-mr-40 opacity-40 -mr-30 "></div>
        )}
      </div>
    </section>
  );
}
