import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Comunidad | MelodyPath",
  description: "Únete a la comunidad de MelodyPath. Participa en retos, foros y rankings con otros estudiantes de música.",
};

export default function ComunidadLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
