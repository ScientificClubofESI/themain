import "./globals.css";
import CurtainReveal from "@/components/loading";
export const metadata = {
  title: "TheMain",
  description: "TheMain - event website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CurtainReveal>
          {children}
        </CurtainReveal>
      </body>
    </html>
  );
}
