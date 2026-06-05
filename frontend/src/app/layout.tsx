import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JOB_AGENT — AI CV Tailoring",
  description:
    "Automatically tailor your CV to any job description using AI. Get match scores, keyword analysis, and instant edits.",
  keywords: ["CV tailoring", "resume", "AI", "job application", "ATS optimization"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
