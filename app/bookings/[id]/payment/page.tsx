"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import {
  Booking,
  formatCurrency,
  getPassengerDisplayInfo,
  getSeatNumbers,
  getOriginCity,
  getDestinationCity,
  getOriginStationName,
  getDestinationStationName,
} from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";

/* -------------------------------------------------------------------------- */
/*                            PAYMENT METHOD COMPONENT                        */
/* -------------------------------------------------------------------------- */

function PaymentComponent({
  booking,
  onPaymentSuccess,
  onPaymentError,
}: {
  booking: Booking;
  onPaymentSuccess: () => void;
  onPaymentError: (error: string) => void;
}) {
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<
    "CARD" | "STRIPE" | "MOCK" | null
  >(null);

  const handlePayment = async (method: "CARD" | "STRIPE" | "MOCK") => {
    if (!booking) {
      onPaymentError("No booking data available");
      return;
    }

    setProcessing(true);
    setSelectedMethod(method);

    try {
      const amount = parseFloat(booking.totalAmount?.toString() || "0");

      const payment = await api.createPayment({
        bookingId: booking.id,
        amount: amount,
        method: method,
        token: method === "STRIPE" ? "mock_stripe_token_123" : undefined,
      });

      await api.confirmPayment(payment.id);

      onPaymentSuccess();
    } catch (err: any) {
      console.error("Payment failed:", err);

      if (
        err.response?.status === 401 ||
        err.message?.includes("Unauthorized")
      ) {
        onPaymentError("Your session has expired. Please sign in again.");
      } else if (err.response?.status === 403) {
        onPaymentError("You don’t have permission to make this payment.");
      } else {
        onPaymentError(
          err.response?.data?.message ||
            err.message ||
            "Payment failed. Please try again."
        );
      }
    } finally {
      setProcessing(false);
      setSelectedMethod(null);
    }
  };

  /* ------------------------- PROCESSING LOADING UI ------------------------ */
  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-pink-200 shadow-md">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mb-4"></div>

        <p className="text-lg font-semibold text-gray-900 mb-1">
          Processing {selectedMethod} payment...
        </p>

        <p className="text-sm text-gray-600 text-center">
          Please wait. Do not close this window.
        </p>

        <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
          <div className="bg-pink-500 h-2 rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  /* -------------------------- PAYMENT SELECTION UI ------------------------ */

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-[#ff4d6d] mb-2">
        Select Payment Method
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Choose one of the available payment options below.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* MOCK PAYMENT */}
        <div
          onClick={() => handlePayment("MOCK")}
          className="border-2 border-[#ffb3c1] hover:border-[#ff4d6d] rounded-xl p-4 bg-[#fff0f3] cursor-pointer shadow-sm hover:shadow-md transition"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-[#ffccd5] text-[#ff4d6d] rounded-full flex items-center justify-center mx-auto mb-3 text-xl">
              🧪
            </div>

            <h4 className="font-semibold text-gray-900 mb-1">Mock Payment</h4>
            <p className="text-sm text-gray-600 mb-3">Fastest for testing</p>

            <button className="w-full bg-[#ff4d6d] hover:bg-[#e63950] text-white py-2 rounded-lg font-semibold">
              Pay with Mock
            </button>
          </div>
        </div>

        {/* CARD PAYMENT */}
        <div
          onClick={() => handlePayment("CARD")}
          className="border-2 border-gray-200 hover:border-green-500 rounded-xl p-4 cursor-pointer bg-white shadow-sm hover:shadow-md transition"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
              💳
            </div>

            <h4 className="font-semibold text-gray-900 mb-1">Credit Card</h4>
            <p className="text-sm text-gray-600 mb-3">Visa / Mastercard</p>

            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold">
              Pay with Card
            </button>
          </div>
        </div>

        {/* STRIPE PAYMENT */}
        <div
          onClick={() => handlePayment("STRIPE")}
          className="border-2 border-gray-200 hover:border-purple-500 rounded-xl p-4 cursor-pointer bg-white shadow-sm hover:shadow-md transition"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
              🔒
            </div>

            <h4 className="font-semibold text-gray-900 mb-1">Stripe</h4>
            <p className="text-sm text-gray-600 mb-3">Secure online payment</p>

            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold">
              Pay with Stripe
            </button>
          </div>
        </div>
      </div>

      {/* SECURITY NOTICE */}
      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
        <p className="text-sm text-yellow-800 font-medium">🔐 Secure Payment</p>
        <p className="text-xs text-yellow-700 mt-1">
          Your payment information is encrypted. For testing, choose Mock
          Payment.
        </p>
      </div>

      {/* TOTAL AMOUNT */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">
            Total Amount:
          </span>
          <span className="text-2xl font-bold text-[#ff4d6d]">
            {formatCurrency(booking.totalAmount)}
          </span>
        </div>

        {booking.expiresAt && (
          <p className="text-sm text-gray-600 mt-2 text-center">
            Payment must be completed before:{" "}
            {new Date(booking.expiresAt).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             MAIN PAYMENT PAGE UI                           */
/* -------------------------------------------------------------------------- */

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();

  const {
    user,
    isAuthenticated,
    loading: authLoading,
    refreshProfile,
  } = useAuth();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const bookingId = params.id as string;

  useEffect(() => {
    if (bookingId && !authLoading) {
      loadBooking();
    }
  }, [bookingId, authLoading]);

  const loadBooking = async () => {
    try {
      setLoading(true);

      if (!isAuthenticated) {
        setError("Please sign in to access this page");
        return;
      }

      const bookingData = await api.getBookingDetails(bookingId);

      if (bookingData.status !== "PENDING") {
        setError(
          `This booking is already ${bookingData.status.toLowerCase()}. No payment needed.`
        );
        return;
      }

      setBooking(bookingData);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Session expired. Please sign in again.");
      } else if (err.response?.status === 404) {
        setError("Booking not found.");
      } else {
        setError("Failed to load booking. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    router.push(`/bookings/${bookingId}?payment=success`);
  };

  const handlePaymentError = (msg: string) => {
    setPaymentError(msg);
    if (msg.includes("session")) {
      refreshProfile();
    }
  };

  const handleRetry = () => {
    setPaymentError("");
    setError("");
    loadBooking();
  };

  const handleBack = () => router.push("/bookings");
  const handleSignIn = () => router.push("/auth/signin");

  /* ------------------- AUTH LOADING + REDIRECT UI ------------------- */

  if (authLoading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-b-2 border-[#ff4d6d] rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Checking authentication...</p>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <NavbarLayout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="text-center max-w-md bg-white p-6 rounded-xl shadow-md border border-pink-100">
            <div className="text-[#ff4d6d] mb-4 text-5xl">🔒</div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Sign In Required
            </h2>

            <p className="text-gray-600 mb-6">
              Please sign in to complete your payment.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleSignIn}
                className="bg-[#ff4d6d] hover:bg-[#e63950] text-white px-6 py-3 rounded-lg font-medium"
              >
                Sign In
              </button>
              <button
                onClick={handleBack}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium"
              >
                Back to Bookings
              </button>
            </div>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  /* ------------------- BOOKING LOADING SCREEN ------------------- */

  if (loading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-b-2 border-[#ff4d6d] rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading booking...</p>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  /* ----------------------- ERROR SCREEN -------------------------- */

  if (error || !booking) {
    return (
      <NavbarLayout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="text-center max-w-md bg-white p-6 rounded-xl shadow-md border border-red-200">
            <div className="text-red-500 text-5xl mb-3">⚠️</div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">{error}</h2>

            <p className="text-gray-600 mb-6">
              {error.includes("session")
                ? "Please sign in again."
                : "Unable to load booking details."}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {error.includes("session") ? (
                <button
                  onClick={handleSignIn}
                  className="bg-[#ff4d6d] hover:bg-[#e63950] text-white px-6 py-3 rounded-lg font-medium"
                >
                  Sign In Again
                </button>
              ) : (
                <button
                  onClick={handleRetry}
                  className="bg-[#ff4d6d] hover:bg-[#e63950] text-white px-6 py-3 rounded-lg font-medium"
                >
                  Try Again
                </button>
              )}

              <button
                onClick={handleBack}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium"
              >
                Back to Bookings
              </button>
            </div>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  /* -------------------------- MAIN PAGE UI ------------------------ */

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-gray-50 py-32">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-[#ff4d6d]">
              Complete Your Payment
            </h1>
            <p className="text-gray-600 mt-1">
              Secure payment for your bus booking
            </p>
            <p className="text-sm text-green-600 mt-1">
              Signed in as: {user?.email}
            </p>
          </div>

          {paymentError && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
              <p className="text-red-700 font-medium">{paymentError}</p>
            </div>
          )}

          {/* BOOKING SUMMARY */}
          <div className="bg-white shadow-md rounded-xl p-6 mb-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Booking Summary
            </h2>

            <div className="p-4 bg-[#fff0f3] rounded-lg border border-[#ffb3c1] flex justify-between items-center mb-4">
              <div>
                <p className="text-sm text-gray-600">PNR</p>
                <p className="text-xl font-semibold">{booking.pnr}</p>
              </div>

              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                Pending Payment
              </span>
            </div>

            {/* ROUTE */}
            <div className="p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-gray-900 mb-3">Journey Details</h3>

              <div className="flex items-center justify-between">
                {/* Origin */}
                <div className="text-center">
                  <p className="font-semibold text-gray-800">
                    {getOriginCity(booking)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {getOriginStationName(booking)}
                  </p>
                  <p className="text-[#ff4d6d] font-bold text-lg mt-1">
                    {booking.trip?.departureTime}
                  </p>
                </div>

                <div className="flex-1 mx-4">
                  <div className="border-t-2 border-gray-300 relative">
                    <span className="absolute top-[-10px] left-1/2 -translate-x-1/2 bg-white px-2 text-xs text-gray-500">
                      {new Date(
                        booking.trip?.departureDate || ""
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Destination */}
                <div className="text-center">
                  <p className="font-semibold text-gray-800">
                    {getDestinationCity(booking)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {getDestinationStationName(booking)}
                  </p>
                  <p className="text-[#ff4d6d] font-bold text-lg mt-1">
                    {booking.trip?.arrivalTime}
                  </p>
                </div>
              </div>
            </div>

            {/* PASSENGERS + BUS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 border border-gray-200 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Passenger Details
                </h3>

                <p className="text-gray-600 flex justify-between">
                  Total Passengers:
                  <span className="font-semibold">{booking.seatCount}</span>
                </p>

                <p className="text-gray-600 flex justify-between mt-1">
                  Seats:
                  <span className="font-semibold">
                    {getSeatNumbers(booking)}
                  </span>
                </p>
              </div>

              <div className="p-4 border border-gray-200 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Bus Details
                </h3>

                <p className="text-gray-600 flex justify-between">
                  Bus:
                  <span className="font-semibold">
                    {booking.trip?.bus?.name}
                  </span>
                </p>

                <p className="text-gray-600 flex justify-between mt-1">
                  License Plate:
                  <span className="font-semibold">
                    {booking.trip?.bus?.licensePlate}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* PAYMENT METHODS SECTION */}
          <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200">
            <PaymentComponent
              booking={booking}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            />
          </div>

          {/* Back button */}
          <div className="text-center mt-6">
            <button
              onClick={handleBack}
              className="text-[#ff4d6d] hover:text-[#e63950] font-medium py-2 px-4 rounded-lg border border-[#ffb3c1] hover:border-[#ff4d6d] transition"
            >
              ← Back to My Bookings
            </button>
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
