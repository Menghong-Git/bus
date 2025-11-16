"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation"; // ✅ FIXED: Add imports

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ FIXED: Get email from URL params or localStorage
  useEffect(() => {
    const urlEmail = searchParams.get("email");
    const storedEmail =
      typeof window !== "undefined" ? localStorage.getItem("otpEmail") : null;

    if (urlEmail) {
      setEmail(urlEmail);
    } else if (storedEmail) {
      setEmail(storedEmail);
    }
  }, [searchParams]);

  const handleVerify = async () => {
    if (!email || !otp) {
      setError("Email and OTP are required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await verifyOtp(email, otp);
      // Navigation happens in AuthContext after successful verification
    } catch (err: any) {
      setError(err.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Verify OTP</h1>

        {email && (
          <p className="text-sm text-gray-600 mb-4 text-center">
            Code sent to: <strong>{email}</strong>
          </p>
        )}

        <input
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) =>
            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          className="border border-gray-300 rounded p-3 mb-4 w-full text-center text-lg font-mono"
          maxLength={6}
        />

        <button
          onClick={handleVerify}
          disabled={loading || otp.length !== 6}
          className="w-full bg-blue-600 text-white px-4 py-3 rounded font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        {error && (
          <p className="text-red-500 mt-4 text-center text-sm">{error}</p>
        )}

        <p className="text-sm text-gray-500 mt-6 text-center">
          Check your email for the 6-digit verification code
        </p>
      </div>
    </div>
  );
}
