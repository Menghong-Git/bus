"use client";

import { AuthProvider } from "./contexts/AuthContext"; // Fixed path
import { QueryClientProvider } from "./providers/QueryClientProvider"; // Fixed path
import NavbarLayout from "./components/Layout/Layout"; // Fixed path

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryClientProvider>
      <AuthProvider>
        <NavbarLayout>{children}</NavbarLayout>
      </AuthProvider>
    </QueryClientProvider>
  );
}
