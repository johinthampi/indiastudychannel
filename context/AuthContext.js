"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import { BASE_URL } from "@/services/baseUrl";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const validateSession = async () => {
  try {
    const session = await getSession();

    if (!session?.accessToken) {
      throw new Error("No token available");
    }

    const res = await fetch(`${BASE_URL}/api/user/me`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Not authenticated");

    const data = await res.json();
    setUser(data.user);
  } catch (err) {
    setUser(null);
    localStorage.removeItem("user");
    router.push("/auth/login");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    // Check for existing session on initial load
    validateSession();

    // Set up periodic session validation
    const interval = setInterval(validateSession, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(interval);
  }, []);

  // Sync user state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        localStorage.removeItem("user");
      }
    }
  }, [user]);

  if (loading) {
    return <div>Loading...</div>; // Or your loading component
  }

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};