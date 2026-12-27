import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import CurtainReveal from "@/components/loading";
import { BurnTransitionProvider } from "@/components/BurnTransition";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "TheMain",
  description: "TheMain - event website",
  icons: {
    icon: "/Logo.svg",
    shortcut: "/Logo.svg",
    apple: "/Logo.svg",
  },
  openGraph: {
    title: "TheMain",
    description: "TheMain - event website",
    images: ["/themain.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TheMain",
    description: "TheMain - event website",
    images: ["/themain.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body>
        <BurnTransitionProvider>
          <CurtainReveal>
            {children}
          </CurtainReveal>
        </BurnTransitionProvider>
      </body>
    </html>
  );
}