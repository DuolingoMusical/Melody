import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel de Administración | MelodyPath",
  description: "Panel de control para administradores de MelodyPath.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
