import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Motion Studio",
  description: "Turn ideas into animated videos with an AI-powered motion design studio."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}