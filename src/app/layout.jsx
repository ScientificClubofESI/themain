import "./globals.css";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import CurtainReveal from "@/components/loading";
import { AmbientNoise, MotionProvider } from "@/components/MotionPrimitives";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata = {
  title: "THE MAIN — 3-Day Hackathon by CSE ESI",
  description:
    "THE MAIN is a 3-day hackathon organized by CSE at ESI Algiers where students and tech enthusiasts collaborate to solve real-world problems.",
  icons: {
    icon: "/Logo.svg",
    shortcut: "/Logo.svg",
    apple: "/Logo.svg",
  },
  openGraph: {
    title: "THE MAIN — Where Challenges Find Solutions",
    description:
      "3-day hackathon by Club Scientifique de l'ESI (CSE), Algiers.",
    images: ["/themain.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "THE MAIN — Where Challenges Find Solutions",
    description:
      "3-day hackathon by Club Scientifique de l'ESI (CSE), Algiers.",
    images: ["/themain.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={cn(
        "dark font-sans",
        inter.variable,
        spaceGrotesk.variable,
        jetbrainsMono.variable,
      )}
    >
      <body className="bg-[#0A0401] text-[#FBFAFA] antialiased">
        <MotionProvider>
          <AmbientNoise />
          <CurtainReveal>{children}</CurtainReveal>
        </MotionProvider>
      </body>
    </html>
  );
}
