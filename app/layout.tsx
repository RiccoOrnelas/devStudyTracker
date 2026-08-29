import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { THEMES, THEME_KEY } from "@/lib/tracker";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DEV Study Tracker",
  description: "Habit tracker de estudos — 100 dias de disciplina.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#010601",
};

const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(${JSON.stringify(
  THEMES
)}.indexOf(t)<0){t="matrix";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="matrix";}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      data-theme="matrix"
      className={plexMono.variable}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
