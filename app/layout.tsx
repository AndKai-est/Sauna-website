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
      <body className="antialiased bg-slate-50 text-slate-900 h-dvh w-full overflow-hidden flex flex-col">
        <div className="flex-1 min-h-0">{children}</div>
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600">
          © 2026 Sauna!. Built with Claude Code
        </footer>
      </body>
    </html>
  );
}
