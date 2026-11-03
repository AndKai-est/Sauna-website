import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sauna! – Saunamees AI Expert",
  description: "Your expert AI assistant for sauna furnishings, stoves, advice and orders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 h-screen w-screen overflow-hidden">
        {children}
      </body>
    </html>
  );
}
