import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reqflow — Request workspace",
  description: "A small workspace for creating and reviewing requests.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
