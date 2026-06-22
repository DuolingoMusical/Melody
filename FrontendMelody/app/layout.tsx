import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Providers from "./providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: {
    default: "MelodyPath — Aprende Musica con IA",
    template: "%s | MelodyPath",
  },
  description:
    "Plataforma inteligente de aprendizaje musical gamificado con Inteligencia Artificial. Aprende piano, guitarra, bateria y canto con tutores IA, deteccion de tonos y gamificacion.",
  keywords: ["musica", "aprendizaje", "IA", "gamificacion", "piano", "guitarra", "bateria", "canto", "MelodyPath"],
  authors: [{ name: "Grupo 3 — UAGRM" }],
  openGraph: {
    title: "MelodyPath — Aprende Musica con IA",
    description: "Aprende piano, guitarra, bateria y canto con IA adaptativa, reconocimiento de tonos y gamificacion.",
    type: "website",
    locale: "es_BO",
    siteName: "MelodyPath",
  },
  twitter: {
    card: "summary_large_image",
    title: "MelodyPath — Aprende Musica con IA",
    description: "Plataforma tipo Duolingo para aprender instrumentos musicales con IA.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <Providers>
          {children}
        </Providers>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#16161f",
              color: "#f1f0ff",
              border: "1px solid #2a2a3a",
              borderRadius: "10px",
              fontFamily: "var(--font-inter)",
            },
            success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
