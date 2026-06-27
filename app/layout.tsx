import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KBD Combo Studio",
  description: "Create keyboard shortcut graphics and export them as PNG overlays.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
