import type { Metadata, Viewport } from "next";
import { Nav, PageShell } from "@/sleazy/grid";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sleazy Docs", template: "%s · Sleazy Docs" },
  description: "Components for the lazy.",
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:`if(location.pathname==='/about'){document.documentElement.className='light';document.documentElement.dataset.aboutIntro='true';}`}} /></head>
      <body>
        <PageShell>
        <Nav name="Sleazy Docs" />
        {children}
        </PageShell>
      </body>
    </html>
  );
}
