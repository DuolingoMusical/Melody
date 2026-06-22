import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Premium | MelodyPath",
  description: "Desbloquea todo el potencial de MelodyPath con el plan Premium.",
};

export default function PremiumLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
