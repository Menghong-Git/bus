import { Inter } from "next/font/google";
import "./globals.css";
import { Metadata } from "next";
import ClientLayout from "./client-layout"; // Import ClientLayout

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bus Booking App",
  description: "Book your bus tickets online",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ClientLayout>{children}</ClientLayout> {/* Wrap with ClientLayout */}
      </body>
    </html>
  );
}
