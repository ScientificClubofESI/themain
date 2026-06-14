import "./globals.css";

export const metadata = {
  title: "TheMain",
  description: "TheMain - event website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
