import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "STIX Trainer",
  description: "STIX 2.1 training tool for CTI analysts"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
