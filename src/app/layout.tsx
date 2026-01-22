import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "מערכת למידה לסטודנטים",
  description: "מערכת לניהול סילבוסים, מאמרים ותוכניות לימודים",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className="antialiased bg-gray-50">
        {children}
      </body>
    </html>
  );
}
