import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Greenwash Swarm",
  description: "Automated ESG integrity analysis with a multi-agent swarm",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
