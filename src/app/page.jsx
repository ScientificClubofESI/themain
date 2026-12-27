import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Mentors from "@/components/Mentors";
import Agenda from "@/components/Agenda";
import Sponsors from "@/components/Sponsors";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import AmbientEmbers from "@/components/AmbientEmbers";
import ScrollEmberRail from "@/components/ScrollEmberRail";
import Reveal from "@/components/Reveal";

export default function Home() {
  return (
    <main className="relative pt-12 bg-[#0A0401]">
      <AmbientEmbers />
      <Navbar />
      <ScrollEmberRail />
      <Hero />
      <Reveal>
        <About />
      </Reveal>
      <Reveal>
        <Mentors />
      </Reveal>
      <Reveal>
        <Agenda />
      </Reveal>
      <Reveal>
        <Sponsors />
      </Reveal>
      <Reveal>
        <Faq />
      </Reveal>
      <Reveal>
        <Footer />
      </Reveal>
    </main>
  );
}
