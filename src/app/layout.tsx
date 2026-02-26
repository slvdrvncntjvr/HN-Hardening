import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDG Blue Team SIEM — Study Jam 6",
  description:
    "Interactive Security Information & Event Management dashboard for Blue Team Defense workshop",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-siem-bg">
        {children}
      </body>
    </html>
  );
}
