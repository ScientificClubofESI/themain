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
    <main className="pt-12 bg-[#0A0401]">
      <Navbar />
      <Hero />
      <About />
      <Mentors />
      <Agenda />
      <Sponsors />
      <Faq />
      <Footer />
    </main>
  );
}
