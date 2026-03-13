import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { MockProvider } from "@/lib/MockContext";
import { Toaster } from 'react-hot-toast';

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
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <MockProvider>
            {children}
            <Toaster position="top-right" 
              toastOptions={{
                style: {
                  background: 'rgba(10, 10, 15, 0.8)',
                  color: '#fff',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }
              }}
            />
          </MockProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
