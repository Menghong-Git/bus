"use client";

import { useState } from "react";
import { formatCurrency } from "@/app/types";

// LUCIDE ICONS
import {
  CreditCard,
  Lock,
  ShieldCheck,
  User,
  Calendar,
  AlertCircle,
} from "lucide-react";

interface PaymentFormProps {
  booking: any;
  paymentMethod: "CARD" | "STRIPE" | "MOCK";
  onProcessPayment: (paymentData: any) => void;
  onCancel: () => void;
  processing?: boolean;
}

export default function PaymentForm({
  booking,
  paymentMethod,
  onProcessPayment,
  onCancel,
  processing = false,
}: PaymentFormProps) {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /****************************
   * VALIDATION
   ****************************/
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (
      !cardDetails.cardNumber ||
      cardDetails.cardNumber.replace(/\s/g, "").length !== 16
    ) {
      newErrors.cardNumber = "Please enter a valid 16-digit card number";
    }

    if (
      !cardDetails.expiryDate ||
      !/^\d{2}\/\d{2}$/.test(cardDetails.expiryDate)
    ) {
      newErrors.expiryDate = "Please enter a valid expiry date (MM/YY)";
    }

    if (!cardDetails.cvv || !/^\d{3,4}$/.test(cardDetails.cvv)) {
      newErrors.cvv = "Please enter a valid CVV";
    }

    if (!cardDetails.cardholderName.trim()) {
      newErrors.cardholderName = "Please enter cardholder name";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /****************************
   * SUBMIT HANDLER
   ****************************/
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onProcessPayment({
        method: paymentMethod,
        cardDetails: {
          ...cardDetails,
          cardNumber: `**** **** **** ${cardDetails.cardNumber.slice(-4)}`, // mask
        },
        amount: booking.totalAmount,
      });
    }
  };

  /****************************
   * FORMAT HELPERS
   ****************************/
  const formatCardNumber = (value: string) => {
    const clean = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    return parts.join(" ");
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  /****************************
   * PAYMENT METHOD LABELS
   ****************************/
  const getMethodDetails = () => {
    switch (paymentMethod) {
      case "CARD":
        return {
          icon: <CreditCard className="h-6 w-6 text-[#ff4d6d]" />,
          title: "Credit / Debit Card",
          desc: "Pay securely using your bank card",
        };
      case "STRIPE":
        return {
          icon: <Lock className="h-6 w-6 text-[#ff4d6d]" />,
          title: "Stripe Payment",
          desc: "Secure payment powered by Stripe",
        };
      case "MOCK":
        return {
          icon: <AlertCircle className="h-6 w-6 text-[#ff4d6d]" />,
          title: "Mock Payment",
          desc: "This is a test checkout flow",
        };
      default:
        return {
          icon: <CreditCard className="h-6 w-6 text-[#ff4d6d]" />,
          title: "Payment",
          desc: "Complete your secure checkout",
        };
    }
  };

  const methodDetails = getMethodDetails();

  /****************************
   * PROCESSING VIEW
   ****************************/
  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center p-10 bg-white rounded-xl border border-[#ffdee6]">
        <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-[#ff4d6d] mb-4"></div>
        <p className="text-xl font-bold text-[#ff4d6d]">
          Processing {methodDetails.title}
        </p>
        <p className="text-sm text-gray-600 text-center mt-2">
          Please wait while we confirm your payment…
        </p>
      </div>
    );
  }

  /****************************
   * PAYMENT FORM UI
   ****************************/
  return (
    <div className="bg-white rounded-xl border border-[#ffdee6] shadow-md">
      {/* HEADER */}
      <div className="px-6 py-5 border-b border-[#ffdee6] bg-[#fff0f3] flex items-center space-x-3">
        {methodDetails.icon}
        <div>
          <h3 className="text-xl font-bold text-[#ff4d6d]">
            {methodDetails.title}
          </h3>
          <p className="text-sm text-gray-600">{methodDetails.desc}</p>
        </div>
      </div>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* CARD NUMBER */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Card Number
          </label>
          <input
            type="text"
            placeholder="1234 5678 9012 3456"
            value={cardDetails.cardNumber}
            onChange={(e) =>
              setCardDetails((p) => ({
                ...p,
                cardNumber: formatCardNumber(e.target.value),
              }))
            }
            maxLength={19}
            className={`w-full p-3 rounded-lg border ${
              errors.cardNumber ? "border-red-300" : "border-gray-300"
            } focus:ring-2 focus:ring-[#ff4d6d]`}
          />
          {errors.cardNumber && (
            <p className="text-sm text-red-600 mt-1">{errors.cardNumber}</p>
          )}
        </div>

        {/* EXPIRY & CVV */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Expiry (MM/YY)
            </label>
            <input
              type="text"
              placeholder="MM/YY"
              maxLength={5}
              value={cardDetails.expiryDate}
              onChange={(e) =>
                setCardDetails((p) => ({
                  ...p,
                  expiryDate: formatExpiry(e.target.value),
                }))
              }
              className={`w-full p-3 rounded-lg border ${
                errors.expiryDate ? "border-red-300" : "border-gray-300"
              } focus:ring-2 focus:ring-[#ff4d6d]`}
            />
            {errors.expiryDate && (
              <p className="text-sm text-red-600 mt-1">{errors.expiryDate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              CVV
            </label>
            <input
              type="text"
              placeholder="123"
              maxLength={4}
              value={cardDetails.cvv}
              onChange={(e) =>
                setCardDetails((p) => ({
                  ...p,
                  cvv: e.target.value.replace(/\D/g, ""),
                }))
              }
              className={`w-full p-3 rounded-lg border ${
                errors.cvv ? "border-red-300" : "border-gray-300"
              } focus:ring-2 focus:ring-[#ff4d6d]`}
            />
            {errors.cvv && (
              <p className="text-sm text-red-600 mt-1">{errors.cvv}</p>
            )}
          </div>
        </div>

        {/* CARDHOLDER NAME */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Cardholder Name
          </label>
          <input
            type="text"
            placeholder="John Doe"
            value={cardDetails.cardholderName}
            onChange={(e) =>
              setCardDetails((p) => ({ ...p, cardholderName: e.target.value }))
            }
            className={`w-full p-3 rounded-lg border ${
              errors.cardholderName ? "border-red-300" : "border-gray-300"
            } focus:ring-2 focus:ring-[#ff4d6d]`}
          />
          {errors.cardholderName && (
            <p className="text-sm text-red-600 mt-1">{errors.cardholderName}</p>
          )}
        </div>

        {/* SECURITY BOX */}
        <div className="bg-[#fff0f3] border border-[#ffdee6] rounded-lg p-4 flex items-start space-x-3">
          <ShieldCheck className="w-6 h-6 text-[#ff4d6d] mt-1" />
          <div>
            <p className="font-semibold text-[#ff4d6d]">Secure Payment</p>
            <p className="text-xs text-gray-600">
              Your payment information is encrypted and protected.
            </p>
          </div>
        </div>

        {/* AMOUNT SUMMARY */}
        <div className="bg-white border border-[#ffdee6] rounded-lg p-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-700">Total:</span>
            <span className="text-2xl font-bold text-green-600">
              {formatCurrency(booking.totalAmount)}
            </span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex space-x-4 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-700 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex-1 bg-[#ff4d6d] text-white py-3 rounded-lg font-semibold hover:bg-[#e8415d] transition"
          >
            Pay {formatCurrency(booking.totalAmount)}
          </button>
        </div>
      </form>
    </div>
  );
}
