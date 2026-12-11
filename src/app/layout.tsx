import type { Metadata } from "next";
import "./globals.css";
import { ScrollEffects } from "../components/ScrollEffects";
import { RouteMotion } from "../components/RouteMotion";

export const metadata: Metadata = {
  title: {
    default: "SD Negeri Pangkalan",
    template: "%s | SD Negeri Pangkalan",
  },
  description: "Website resmi SD Negeri Pangkalan, Kecamatan Parungkuda, Kabupaten Sukabumi.",
  icons: {
    icon: "/school-logo.png",
    shortcut: "/school-logo.png",
    apple: "/school-logo.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body><RouteMotion>{children}</RouteMotion><ScrollEffects /></body>
    </html>
  );
}
