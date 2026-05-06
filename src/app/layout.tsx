import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";

import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  axes: ["opsz"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Michigan History Map",
  description:
    "A geographic archive of first-person Michigan histories, pinned to the places they happened.",
};

/**
 * Root layout. Renders the implicit `children` slot (map view) and the named
 * `@modal` parallel-route slot used by intercepted story routes.
 */
export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-paper text-ink antialiased">
        {children}
        {modal}
      </body>
    </html>
  );
}
