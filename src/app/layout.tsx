import type { Metadata } from "next";
import "./globals.css";
import { ScrollEffects } from "../components/ScrollEffects";
import { RouteMotion } from "../components/RouteMotion";

const themeInitializationScript = `
try {
  const savedTheme = localStorage.getItem("sdnp-theme");
  const theme = savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  document.documentElement.dataset.theme = theme;
} catch (error) {
  console.error("Gagal membaca preferensi tema.", error);
  document.documentElement.dataset.theme = "light";
}
`;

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
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      </head>
      <body><RouteMotion>{children}</RouteMotion><ScrollEffects /></body>
    </html>
  );
}
