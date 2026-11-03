import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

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
      <body className="antialiased bg-slate-50 text-slate-900 h-dvh w-full overflow-hidden">
        {children}
      </body>
    </html>
  );
}
