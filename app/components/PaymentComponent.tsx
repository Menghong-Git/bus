"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { formatCurrency, toNumber } from "@/app/types";
import { paymentService } from "../service/paymentService";

// Lucide Icons
import {
  CreditCard,
  Lock,
  FlaskConical,
  ShieldCheck,
  CircleDollarSign,
} from "lucide-react";

interface PaymentComponentProps {
  booking: any;
  onPaymentSuccess?: () => void;
  onPaymentError?: (error: string) => void;
  onAuthRequired?: () => void;
}

export default function PaymentComponent({
  booking,
  onPaymentSuccess,
  onPaymentError,
  onAuthRequired,
}: PaymentComponentProps) {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<
    "CARD" | "STRIPE" | "MOCK" | null
  >(null);

  const handlePayment = async (method: "CARD" | "STRIPE" | "MOCK") => {
    if (!booking) {
      onPaymentError?.("No booking data available");
      return;
    }

    setProcessing(true);
    setSelectedMethod(method);

    try {
      const amount = toNumber(booking.totalAmount);

      const payment = await paymentService.createPayment({
        bookingId: booking.id,
        amount,
        method,
        token: method === "STRIPE" ? "mock_stripe_token_123" : undefined,
      });

      await paymentService.confirmPayment(payment.id);

      if (onPaymentSuccess) {
        onPaymentSuccess();
      } else {
        router.push(`/bookings/${booking.id}?payment=success`);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        if (onAuthRequired) {
          onAuthRequired();
        } else {
          onPaymentError?.("Please sign in to complete payment");
          setTimeout(() => router.push("/auth/signin"), 1500);
        }
      } else {
        onPaymentError?.(err.message || "Payment failed. Please try again.");
      }
    } finally {
      setProcessing(false);
      setSelectedMethod(null);
    }
  };

  const handleMockPayment = () => handlePayment("MOCK");
  const handleCardPayment = () => handlePayment("CARD");
  const handleStripePayment = () => handlePayment("STRIPE");

  /****************************
   * PROCESSING VIEW
   ****************************/
  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-[#ffdee6] shadow-sm">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#ff4d6d] mb-4"></div>

        <p className="text-lg font-semibold text-[#ff4d6d] mb-2">
          Processing {selectedMethod} Payment
        </p>

        <p className="text-sm text-gray-600 text-center">
          Please wait while we process your payment.
          <br />
          Do not close this window.
        </p>

        <div className="mt-4 w-full bg-[#ffe2ea] rounded-full h-2">
          <div className="bg-[#ff4d6d] h-2 rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  /****************************
   * MAIN UI – Styled
   ****************************/
  return (
    <div className="space-y-8 bg-white p-6 rounded-xl border border-[#ffdee6] shadow-sm">
      {/* Title */}
      <div>
        <h3 className="text-2xl font-bold text-[#ff4d6d] mb-1">
          Select Payment Method
        </h3>
        <p className="text-sm text-gray-600">
          Choose a method to complete your booking securely.
        </p>
      </div>

      {/* Payment Method Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* MOCK PAYMENT */}
        <div
          className="cursor-pointer bg-[#fff0f3] border-2 border-[#ffdee6] hover:border-[#ff4d6d] p-6 rounded-xl shadow-sm transition"
          onClick={handleMockPayment}
        >
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="w-14 h-14 bg-[#ffdee6] rounded-full flex items-center justify-center">
              <FlaskConical className="h-7 w-7 text-[#ff4d6d]" />
            </div>

            <h4 className="font-semibold text-gray-900">Mock Payment</h4>
            <p className="text-sm text-gray-600">Best for testing</p>

            <button className="w-full bg-[#ff4d6d] text-white py-2 rounded-lg font-semibold hover:bg-[#e8415d]">
              Pay with Mock
            </button>
          </div>
        </div>

        {/* CARD PAYMENT */}
        <div
          className="cursor-pointer bg-white border border-gray-200 hover:border-[#ff4d6d] p-6 rounded-xl shadow-sm transition"
          onClick={handleCardPayment}
        >
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="w-14 h-14 bg-pink-100 rounded-full flex items-center justify-center">
              <CreditCard className="h-7 w-7 text-[#ff4d6d]" />
            </div>

            <h4 className="font-semibold text-gray-900">Credit / Debit Card</h4>
            <p className="text-sm text-gray-600">Visa & Mastercard</p>

            <button className="w-full bg-black text-white py-2 rounded-lg font-semibold hover:opacity-90">
              Pay with Card
            </button>
          </div>
        </div>

        {/* STRIPE PAYMENT */}
        <div
          className="cursor-pointer bg-white border border-gray-200 hover:border-[#ff4d6d] p-6 rounded-xl shadow-sm transition"
          onClick={handleStripePayment}
        >
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center">
              <Lock className="h-7 w-7 text-purple-600" />
            </div>

            <h4 className="font-semibold text-gray-900">Stripe</h4>
            <p className="text-sm text-gray-600">Secure online payment</p>

            <button className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700">
              Pay with Stripe
            </button>
          </div>
        </div>
      </div>

      {/* Notice Box */}
      <div className="bg-[#fff0f3] border border-[#ffdee6] rounded-xl p-4 flex space-x-3">
        <ShieldCheck className="h-6 w-6 text-[#ff4d6d]" />
        <div>
          <p className="font-semibold text-[#ff4d6d]">Secure Payment System</p>
          <p className="text-xs text-gray-700 mt-1">
            Your data is encrypted. Mock payments create real booking records
            but do not charge money.
          </p>
        </div>
      </div>

      {/* Amount Summary */}
      <div className="bg-white border border-[#ffdee6] rounded-xl p-4 shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-700">Total:</span>
          <span className="text-2xl font-bold text-[#ff4d6d]">
            {formatCurrency(booking.totalAmount)}
          </span>
        </div>

        {booking.expiresAt && (
          <p className="text-sm text-gray-500 text-center mt-2">
            Payment expires on {new Date(booking.expiresAt).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}
