// app/contexts/AuthContext.tsx
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import {
  User,
  AuthResponse,
  LoginOtpResponse,
  LoginSuccessResponse,
} from "../types";
import { api } from "../lib/api";

// ---- Context Type ----
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (userData: RegisterPayload) => Promise<User>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
  loading: boolean;
  isPassenger: boolean;
  isOperator: boolean;
  isAdmin: boolean;
  userId: string | null; // ADD THIS: Direct access to user ID
}

// ---- DTOs ----
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  role: "Passenger" | "Operator" | "Admin";
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  licensePlate?: string;
  busType?: string;
  driverPhone?: string;
}

// ---- Context ----
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to convert backend role to frontend role format
const convertRoleToFrontend = (
  backendRole: string
): "Passenger" | "Operator" | "Admin" => {
  const roleMap: { [key: string]: "Passenger" | "Operator" | "Admin" } = {
    PASSENGER: "Passenger",
    OPERATOR: "Operator",
    ADMIN: "Admin",
    Passenger: "Passenger",
    Operator: "Operator",
    Admin: "Admin",
  };

  return roleMap[backendRole] || "Passenger";
};

// Helper functions to set auth token directly
const setAuthToken = (token: string) => {
  if (token) {
    // Set the token in axios default headers
    api.client.defaults.headers.Authorization = `Bearer ${token}`;
    Cookies.set("auth_token", token, { expires: 7 });
  }
};

const clearAuthToken = () => {
  delete api.client.defaults.headers.Authorization;
  Cookies.remove("auth_token");
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // Start with loading true

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async (): Promise<void> => {
    try {
      const token = Cookies.get("auth_token");
      if (!token) {
        setLoading(false);
        return;
      }

      // Set the token for API calls
      setAuthToken(token);

      try {
        const userData = await api.getProfile();
        if (userData) {
          // Convert backend role to frontend format
          const formattedUser = {
            ...userData,
            role: convertRoleToFrontend(userData.role),
          };
          setUser(formattedUser);
          setIsAuthenticated(true);
        }
      } catch (profileError) {
        console.error("Profile fetch failed:", profileError);
        // If profile fetch fails, clear the invalid token
        clearAuthToken();
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      // Clear invalid token
      clearAuthToken();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async (): Promise<void> => {
    try {
      const userData = await api.getProfile();
      if (userData) {
        const formattedUser = {
          ...userData,
          role: convertRoleToFrontend(userData.role),
        };
        setUser(formattedUser);
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error("Failed to refresh profile:", err);
      // If refresh fails, user might be logged out
      logout();
    }
  };

  // More flexible type guards
  const isOtpResponse = (response: any): response is LoginOtpResponse => {
    return (
      response &&
      (response.requiresOtp === true ||
        response.requiresOtp === "true" ||
        response.message?.includes("OTP") ||
        response.message?.includes("otp"))
    );
  };

  const isSuccessResponse = (
    response: any
  ): response is LoginSuccessResponse => {
    return (
      response &&
      (response.access_token || response.accessToken) &&
      response.user
    );
  };

  const login = async (
    credentials: LoginCredentials
  ): Promise<AuthResponse> => {
    try {
      console.log("🔐 Attempting login with:", credentials.email);
      const res = await api.signIn(credentials);

      console.log("📨 Login API response:", res);

      // Use type guards to check response type
      if (isOtpResponse(res)) {
        console.log("✅ OTP required for login");
        if (typeof window !== "undefined") {
          localStorage.setItem("otpEmail", credentials.email);
        }
        return {
          requiresOtp: true,
          email: credentials.email,
          message: res.message,
        };
      }

      if (isSuccessResponse(res)) {
        console.log("✅ Login successful, setting tokens");
        // Convert backend role to frontend format
        const formattedUser = {
          ...res.user,
          role: convertRoleToFrontend(res.user.role),
        };

        // Set the auth token using our helper function
        setAuthToken(res.access_token);
        setUser(formattedUser);
        setIsAuthenticated(true);

        return {
          access_token: res.access_token,
          refresh_token: res.refresh_token,
          user: formattedUser,
        };
      }

      console.error("❌ Unexpected response structure:", res);
      throw new Error("Unexpected response from login");
    } catch (error: any) {
      console.error("❌ Login error:", error);
      console.error("❌ Error response:", error.response?.data);
      throw new Error(error.response?.data?.message || "Login failed");
    }
  };

  const verifyOtp = async (email: string, otp: string): Promise<void> => {
    const res = await api.verifyOtp({ email, otp });
    if (!res.access_token || !res.user) {
      throw new Error("OTP verification failed");
    }

    // Convert backend role to frontend format
    const formattedUser = {
      ...res.user,
      role: convertRoleToFrontend(res.user.role),
    };

    // Set the auth token using our helper function
    setAuthToken(res.access_token);
    setUser(formattedUser);
    setIsAuthenticated(true);

    if (typeof window !== "undefined") {
      localStorage.removeItem("otpEmail");
    }
  };

  const register = async (userData: RegisterPayload): Promise<User> => {
    // Convert frontend role to backend format for API call
    const backendUserData = {
      ...userData,
      role: userData.role.toUpperCase() as any,
    };

    const res = await api.signUp(backendUserData);

    if (!res.user) {
      throw new Error("Registration failed — user not returned");
    }

    // Convert backend role to frontend format
    const formattedUser = {
      ...res.user,
      role: convertRoleToFrontend(res.user.role),
    };

    if (res.access_token) {
      // Set the auth token using our helper function
      setAuthToken(res.access_token);
      setUser(formattedUser);
      setIsAuthenticated(true);
    }

    return formattedUser;
  };

  const logout = (): void => {
    clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);

    // Clear any stored OTP email
    if (typeof window !== "undefined") {
      localStorage.removeItem("otpEmail");
    }

    // Redirect to login page
    router.push("/auth/signin");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userId: user?.id || null,
        isAuthenticated,
        login,
        register,
        refreshProfile,
        verifyOtp,
        logout,
        loading,
        isPassenger: user?.role === "Passenger",
        isOperator: user?.role === "Operator",
        isAdmin: user?.role === "Admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};
