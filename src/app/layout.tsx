import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriPulse — AI-Powered Health & Fitness Tracker",
  description:
    "Track nutrition, workouts, hydration, and goals with AI-powered food analysis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
