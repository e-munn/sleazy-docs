import type { Metadata } from "next";
import { Nav, PageShell } from "sleazy-docs";
import "./globals.css";

export const metadata: Metadata = { title: "Hatch", description: "Architectural hatch patterns for UI." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>
        <PageShell>
        <Nav name="Hatch" />
        {children}
        </PageShell>
      </body>
    </html>
  );
}
