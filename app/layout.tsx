import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "e-Hotels",
  description: "Hotel booking and renting dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-muted/30 text-foreground flex flex-col">
        {children}
      </body>
    </html>
  );
}
