// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "./providers"; // ← Import your provider wrapper

export const metadata: Metadata = {
  title: "dayak",
  description: "…",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>  {/* ✅ Wrap children with Providers */}
          {children}
        </Providers>
      </body>
    </html>
  );
}