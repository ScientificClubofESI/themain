"use client";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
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
export default function Navbar() {
  const mobile = resize(1024);
  const [open, setOpen] = useState(false);
  const navbarElements = [
    { name: "About", link: "#About" },
    { name: "Mentors", link: "#Mentors" },
    { name: "Agenda", link: "#Agenda" },
    { name: "Sponsor", link: "#Sponsor" },
    { name: "FAQs", link: "#FAQs" },
  ];
  return (
    <nav
      className={`max-lg:pr-10 fixed w-full top-0 left-0 z-50 h-28 pl-20 max-xl:pl-12 items-center flex flex-row justify-between max-lg:text-[42px] text-white text-[20px] font-medium lg:border-b-[#23201F] lg:border-b-[0.5px] 
        ${open ? "bg-[#0A0401]" : "bg-[#0A0401]/10 backdrop-blur-[3px] "}
        `}
    >
      <div className=" h-full items-center flex ">
        <Image src="/Logo.svg" height={32} width={142} alt="Logo" />
      </div>
      {!mobile ? (
        <>
          <div className="flex flex-row w-140.75 justify-between ">
            {" "}
            {navbarElements.map((item) => (
              <a
                key={item.name}
                href={item.link}
                className="relative group inline-block pb-0.5"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-white transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </div>
        </>
      ) : (
        <>
          {!open ? (
            <Menu
              height={42}
              width={42}
              className="cursor-pointer"
              onClick={() => setOpen(!open)}
            />
          ) : (
            <X
              height={42}
              width={42}
              onClick={() => setOpen(!open)}
              className="cursor-pointer"
            />
          )}
          {
            <div
              className={`flex  flex-col gap-y-10.5 absolute items-center pt-12.25 justify-between   top-28 bg-[#0A0401] right-0  w-full h-[calc(100vh-7rem)] pb-20 transition-opacity duration-250
      ${open ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none -translate-y-4"}`}
            >
              {" "}
              {navbarElements.map((item) => (
                <a
                  key={item.name}
                  href={item.link}
                  className="relative group inline-block pb-0.5"
                  onClick={() => setOpen(false)}
                >
                  {item.name}
                  <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-white transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
              <button className="text-[24px] hover:scale-x-101 group bg-[#ED4009] cursor-pointer gap-x-4.5 rounded-[42px] pt-3.5 pb-3.5 pr-6 pl-8 flex flex-row text-center items-center hover:bg-[#FF5722] transition-colors duration-300">
                <Link href="../register"> Register Now </Link>

                <ArrowUpRight
                  height={30}
                  width={30}
                  strokeWidth={1.5}
                  className="shrink-0 group-hover:rotate-45 transition-transform duration-350"
                />
              </button>
              <div
                className="h-40 w-40 bg-[#F06032] rounded-full absolute -left-25 top-100 blur-3xl opacity-80
  "
              ></div>
            </div>
          }
        </>
      )}
      <button className="border-l-[#23201F] border-l cursor-pointer p-12 max-xl:p-8 h-full flex items-center max-lg:hidden hover:bg-[#ED4009]/20 transition-colors duration-300">
        <Link href="../register"> Register Now </Link>
      </button>
    </nav>
  );
}
