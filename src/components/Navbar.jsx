import Image from "next/image";
export default function Navbar() {
  const navbarElements = [
    { name: "About", link: "#About" },
    { name: "Mentors", link: "#Mentors" },
    { name: "Agenda", link: "#Agenda" },
    { name: "Sponsor", link: "#Sponsor" },
    { name: "FAQs", link: "#FAQs" },
  ];
  return (
    <nav className="backdrop-blur-[3px]  fixed w-full h-28 pl-20 max-xl:pl-12 items-center flex flex-row justify-between bg-[#0A0401]/10 text-white text-[20px] font-medium border-b-[#23201F] border-b-[0.5px] ">
    
      <div>
        <Image src="/Logo.svg" height={32} width={142} alt="Logo" />
      </div>
      <div className="flex flex-row w-140.75 justify-between ">
        {" "}
        {navbarElements.map((item) => (
          <a key={item.name} href={item.link}>
            {item.name}
          </a>
        ))}
      </div>

      <div className="border-l-[#23201F] border-l cursor-pointer p-12 max-xl:p-8 h-full flex items-center">
        Register Now
      </div>
    
    </nav>
  );
}
