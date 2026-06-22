import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iniciar Sesión | MelodyPath",
  description: "Accede a tu cuenta de MelodyPath para continuar tu viaje musical con IA.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
