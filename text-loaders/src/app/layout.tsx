import type { Metadata } from "next";
import { Nav, PageShell } from "sleazy-docs";
import "./globals.css";

export const metadata: Metadata = { title: "Inkling", description: "Loading shown inside the text itself." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PageShell>
        <Nav name="Inkling" />
        {children}
        </PageShell>
      </body>
    </html>
  );
}
