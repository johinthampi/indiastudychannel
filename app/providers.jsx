// app/providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ className: "rounded-lg shadow-md" }} />
        {children}
      </AuthProvider>
    </SessionProvider>
  );
}