"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";
import { formatCurrency } from "@/app/types";
import PaymentForm from "./PaymentForm";

// Lucide Icons
import {
  CreditCard,
  ShieldCheck,
  FlaskConical,
  Lock,
  CircleDollarSign,
} from "lucide-react";

interface MockPaymentComponentProps {
  booking: any;
  onPaymentSuccess?: (payment: any) => void;
  onPaymentError?: (error: string) => void;
}

type PaymentStep = "select-method" | "payment-form";

export default function MockPaymentComponent({
  booking,
  onPaymentSuccess,
  onPaymentError,
}: MockPaymentComponentProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<PaymentStep>("select-method");
  const [selectedMethod, setSelectedMethod] = useState<
    "CARD" | "STRIPE" | "MOCK" | null
  >(null);
  const [processing, setProcessing] = useState(false);

  const handleMethodSelect = (method: "CARD" | "STRIPE" | "MOCK") => {
    setSelectedMethod(method);
    setCurrentStep("payment-form");
  };

  const handleBackToMethods = () => {
    setSelectedMethod(null);
    setCurrentStep("select-method");
  };

  /****************************
   * PAYMENT PROCESS LOGIC
   ****************************/
  const processPayment = async (paymentData: any) => {
    if (!booking || !selectedMethod) {
      onPaymentError?.("No booking data or payment method selected");
      return;
    }

    setProcessing(true);

    try {
      const amount = parseFloat(booking.totalAmount?.toString() || "0");

      const apiPaymentData: any = {
        bookingId: booking.id,
        amount,
        method: selectedMethod,
      };

      if (selectedMethod === "STRIPE") {
        apiPaymentData.token = "mock_stripe_token_" + Date.now();
      }

      const payment = await api.createPayment(apiPaymentData);
      const confirmed = await api.confirmPayment(payment.id);

      try {
        await api.completeBooking(booking.id, payment.id);
      } catch (completeError) {
        console.warn("Booking completed but warning:", completeError);
      }

      if (onPaymentSuccess) {
        onPaymentSuccess({
          ...payment,
          cardDetails: paymentData.cardDetails,
        });
      } else {
        router.push(
          `/bookings/${booking.id}?payment=success&method=${selectedMethod}`
        );
      }
    } catch (err: any) {
      let msg = "Payment failed. Please try again.";

      if (err.response?.data?.message) msg = err.response?.data?.message;

      onPaymentError?.(msg);
    } finally {
      setProcessing(false);
    }
  };

  /****************************
   * PAYMENT FORM UI
   ****************************/
  if (currentStep === "payment-form" && selectedMethod) {
    return (
      <PaymentForm
        booking={booking}
        paymentMethod={selectedMethod}
        onProcessPayment={processPayment}
        onCancel={handleBackToMethods}
        processing={processing}
      />
    );
  }

  /****************************
   * PAYMENT METHOD SELECTION UI
   ****************************/
  return (
    <div className="space-y-8 bg-white p-6 rounded-xl border border-[#ffdee6] shadow-sm">
      {/* Title */}
      <div>
        <h3 className="text-2xl font-bold text-[#ff4d6d] mb-2">
          Select Payment Method
        </h3>
        <p className="text-sm text-gray-600">
          Choose a payment method below to complete your booking.
        </p>
      </div>

      {/* Method Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* MOCK PAYMENT */}
        <div
          onClick={() => handleMethodSelect("MOCK")}
          className="cursor-pointer bg-[#fff0f3] border-2 border-[#ffdee6] hover:border-[#ff4d6d] rounded-xl p-6 transition shadow-sm"
        >
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#ffdee6] flex items-center justify-center">
              <FlaskConical className="h-7 w-7 text-[#ff4d6d]" />
            </div>
            <h4 className="font-semibold text-gray-900">Mock Payment</h4>
            <p className="text-sm text-gray-600">Testing payment simulation</p>

            <div className="w-full bg-[#ff4d6d] text-white rounded-lg py-2 font-semibold hover:bg-[#e8415d]">
              Pay with Mock
            </div>
          </div>
        </div>

        {/* CARD PAYMENT */}
        <div
          onClick={() => handleMethodSelect("CARD")}
          className="cursor-pointer bg-white border border-gray-200 hover:border-[#ff4d6d] rounded-xl p-6 transition shadow-sm"
        >
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-pink-100 flex items-center justify-center">
              <CreditCard className="h-7 w-7 text-[#ff4d6d]" />
            </div>
            <h4 className="font-semibold text-gray-900">Card Payment</h4>
            <p className="text-sm text-gray-600">Visa / Mastercard</p>

            <div className="w-full bg-black text-white rounded-lg py-2 font-semibold hover:opacity-90">
              Pay with Card
            </div>
          </div>
        </div>

        {/* STRIPE PAYMENT */}
        <div
          onClick={() => handleMethodSelect("STRIPE")}
          className="cursor-pointer bg-white border border-gray-200 hover:border-[#ff4d6d] rounded-xl p-6 transition shadow-sm"
        >
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center">
              <Lock className="h-7 w-7 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900">Stripe Payment</h4>
            <p className="text-sm text-gray-600">Secure checkout</p>

            <div className="w-full bg-purple-600 text-white rounded-lg py-2 font-semibold hover:bg-purple-700">
              Pay with Stripe
            </div>
          </div>
        </div>
      </div>

      {/* Notice Box */}
      <div className="bg-[#fff0f3] border border-[#ffdee6] rounded-lg p-4 flex space-x-3">
        <ShieldCheck className="h-6 w-6 text-[#ff4d6d] mt-0.5" />
        <div>
          <p className="font-semibold text-[#ff4d6d]">Secure Mock Payment</p>
          <p className="text-xs text-gray-700 mt-1">
            This is a **safe test environment**. Payments are simulated, but a
            real record will be created for testing.
          </p>
        </div>
      </div>

      {/* Amount Summary */}
      <div className="bg-white border border-[#ffdee6] rounded-lg p-4 shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-700">Total:</span>
          <span className="text-2xl font-bold text-[#ff4d6d]">
            {formatCurrency(booking.totalAmount)}
          </span>
        </div>

        {booking.expiresAt && (
          <p className="text-sm text-gray-500 mt-2 text-center">
            Payment expires on {new Date(booking.expiresAt).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}
