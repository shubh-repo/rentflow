import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { MockProvider } from "@/lib/MockContext";
import { Toaster } from 'sonner';
import Script from "next/script";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentFlow | Automated Rent Collection for Landlords",
  description: "Collect rent automatically, track tenant payments, and manage properties from one simple dashboard.",
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png", sizes: "32x32" },
      { url: "/logo.png", type: "image/png", sizes: "64x64" },
      { url: "/logo.png", type: "image/png", sizes: "192x192" },
    ],
    apple: { url: "/logo.png", type: "image/png", sizes: "180x180" },
    shortcut: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <MockProvider>
            {children}
            <Toaster richColors theme="dark" position="top-right" />
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
          </MockProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
