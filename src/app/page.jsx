import CurtainReveal from "@/components/loading";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Mentors from "@/components/Mentors";
import Agenda from "@/components/Agenda";
import Sponsors from "@/components/Sponsors";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <CurtainReveal>
      <main className="relative bg-[#0A0401] text-[#FBFAFA] overflow-x-clip">
        <Navbar />
        <Hero />
        <About />
        <Mentors />
        <Agenda />
        <Sponsors />
        <Faq />
        <Footer />
      </main>
    </CurtainReveal>
  );
}
