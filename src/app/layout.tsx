import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { MockProvider } from "@/lib/MockContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentFlow | Automated Rent Collection for Landlords",
  description: "Collect rent automatically, track tenant payments, and manage properties from one simple dashboard.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          <MockProvider>
            {children}
          </MockProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
