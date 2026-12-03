import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Auditoría de Competencias",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
