import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MK Sweety - Reel Generator",
  description: "Create Instagram Reels for MK Sweety products",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="ltr">
      <body className="bg-[#FAF6F1] text-[#3C2415] min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
