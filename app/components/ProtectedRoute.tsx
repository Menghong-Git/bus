"use client";


import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("Passenger" | "Operator" | "Admin")[];
}

/**
 * Protects pages that require authentication or specific roles.
 * Usage:
 *   <ProtectedRoute> ... </ProtectedRoute>
 *   <ProtectedRoute allowedRoles={["Admin"]}> ... </ProtectedRoute>
 */
export const ProtectedRoute = ({
  children,
  allowedRoles,
}: ProtectedRouteProps) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/auth/signin");
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        router.replace("/unauthorized"); // optional
      }
    }
  }, [loading, isAuthenticated, user, allowedRoles, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
};
