"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api, { formatCurrency, toNumber } from "@/app/lib/api";
import { Booking, Payment } from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const bookingId = params.id as string;

  useEffect(() => {
    if (isAuthenticated && bookingId) {
      loadBooking();
    }
  }, [isAuthenticated, bookingId]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      const bookingData = await api.getBookingDetails(bookingId);

      // Validate booking before payment
      const validation = await api.validateBookingForPayment(bookingId);

      if (!validation.valid) {
        setError(
          validation.message || "Booking is no longer valid for payment"
        );
        return;
      }

      setBooking(bookingData);
    } catch (err: any) {
      console.error("Error loading booking:", err);
      setError("Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (method: "CARD" | "STRIPE" | "MOCK") => {
    if (!booking) return;

    setProcessing(true);
    try {
      // Use toNumber helper for consistent numeric conversion with null safety
      const amount = toNumber(booking.totalAmount);

      // Create payment
      const payment = await api.createPayment({
        bookingId: booking.id,
        amount: amount,
        method: method,
      });

      // Complete booking after successful payment
      const completedBooking = await api.completeBooking(
        booking.id,
        payment.id
      );

      // Redirect to booking confirmation
      router.push(`/bookings/${booking.id}?payment=success`);
    } catch (err: any) {
      console.error("Payment failed:", err);
      alert("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Please sign in to complete payment
            </h2>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  if (loading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading payment details...</p>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  if (error || !booking) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {error || "Booking not found"}
            </h2>
            <button
              onClick={() => router.push("/bookings")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Bookings
            </button>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-gray-50 py-32">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              Complete Payment
            </h1>

            {/* Booking Summary */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h2 className="text-lg font-semibold mb-3">Booking Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>PNR:</span>
                  <span className="font-semibold">{booking.pnr}</span>
                </div>
                <div className="flex justify-between">
                  <span>Route:</span>
                  <span>
                    {booking.trip?.route?.origin?.city} →{" "}
                    {booking.trip?.route?.destination?.city}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Passengers:</span>
                  <span>{booking.seatCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Seats:</span>
                  <span>
                    {booking.passengerDetails
                      ?.map((p) => p.seatNumber)
                      .join(", ")}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total Amount:</span>
                  <span className="text-green-600">
                    {formatCurrency(booking.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-3">
                Select Payment Method
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment("MOCK")}
                  disabled={processing}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                  {processing ? "Processing..." : "Pay with Mock Payment"}
                </button>

                <button
                  onClick={() => handlePayment("CARD")}
                  disabled={processing}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                >
                  {processing ? "Processing..." : "Pay with Credit Card"}
                </button>

                <button
                  onClick={() => handlePayment("STRIPE")}
                  disabled={processing}
                  className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed"
                >
                  {processing ? "Processing..." : "Pay with Stripe"}
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                🔒 Your payment is secure. Seats are reserved until{" "}
                {new Date(booking.expiresAt!).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
