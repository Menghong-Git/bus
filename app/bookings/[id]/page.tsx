"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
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
import Link from "next/link";
import NavbarLayout from "@/app/components/Layout/Layout";

// Safe date formatting utilities
const formatDate = (dateString: string | undefined | null): string => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatTime = (timeString: string | undefined | null): string => {
  if (!timeString) return "N/A";
  return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateTime = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString) return "N/A";
  return new Date(dateTimeString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDuration = (
  departure: string | undefined | null,
  arrival: string | undefined | null
): string => {
  if (!departure || !arrival) return "N/A";

  const depTime = new Date(`2000-01-01T${departure}`);
  const arrTime = new Date(`2000-01-01T${arrival}`);

  const diffMs = arrTime.getTime() - depTime.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
};

export default function BookingDetails() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const bookingId = params.id as string;
  const paymentSuccess = searchParams.get("payment") === "success";
  const paymentMethod = searchParams.get("method");

  useEffect(() => {
    if (isAuthenticated && bookingId) {
      fetchBookingDetails();
    }
  }, [isAuthenticated, bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const bookingData = await api.getBookingDetails(bookingId);
      setBooking(bookingData);
    } catch (err: any) {
      console.error("Error fetching booking details:", err);
      setError("Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel this booking? This action cannot be undone."
      )
    ) {
      return;
    }

    setCancelling(true);
    try {
      await api.cancelBooking(bookingId);
      // Refresh booking details to get updated status
      await fetchBookingDetails();
    } catch (err: any) {
      console.error("Error cancelling booking:", err);
      alert("Failed to cancel booking. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const handleCompletePayment = () => {
    router.push(`/bookings/${bookingId}/payment`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "TICKETED":
      case "CONFIRMED":
        return "bg-green-100 text-green-800";
      case "PAID":
        return "bg-blue-100 text-blue-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "EXPIRED":
        return "bg-gray-100 text-gray-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      case "REFUNDED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "TICKETED":
      case "CONFIRMED":
        return { text: "Confirmed", color: "bg-green-100 text-green-800" };
      case "PAID":
        return { text: "Paid", color: "bg-blue-100 text-blue-800" };
      case "PENDING":
        return {
          text: "Pending Payment",
          color: "bg-yellow-100 text-yellow-800",
        };
      case "CANCELLED":
        return { text: "Cancelled", color: "bg-red-100 text-red-800" };
      case "EXPIRED":
        return { text: "Expired", color: "bg-gray-100 text-gray-800" };
      case "FAILED":
        return { text: "Failed", color: "bg-red-100 text-red-800" };
      case "REFUNDED":
        return { text: "Refunded", color: "bg-purple-100 text-purple-800" };
      default:
        return { text: status, color: "bg-gray-100 text-gray-800" };
    }
  };

  // Safe helper functions to access nested properties
  const getTripDate = (booking: Booking): string | undefined => {
    return booking.trip?.departureDate || booking.trip?.date;
  };

  const getDepartureTime = (booking: Booking): string | undefined => {
    return booking.trip?.departureTime;
  };

  const getArrivalTime = (booking: Booking): string | undefined => {
    return booking.trip?.arrivalTime;
  };

  const getBusLicensePlate = (booking: Booking): string => {
    return booking.trip?.bus?.licensePlate || "Unknown";
  };

  const getBusCapacity = (booking: Booking): string => {
    return booking.trip?.bus?.capacity
      ? `${booking.trip.bus.capacity} seats`
      : "Unknown";
  };

  const getTripStatus = (booking: Booking): string => {
    return booking.trip?.status || "Unknown";
  };

  // Get passenger count safely
  const getPassengerCount = (booking: Booking): number => {
    return getPassengerDisplayInfo(booking).length;
  };

  if (!isAuthenticated) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Please sign in to view booking details
            </h2>
            <Link
              href="/auth/signin"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Sign In
            </Link>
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
            <p className="text-gray-600">Loading booking details...</p>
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
            <Link
              href="/bookings"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to My Bookings
            </Link>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  const statusBadge = getStatusBadge(booking.status);
  const passengers = getPassengerDisplayInfo(booking);

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-gray-50 py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Payment Success Banner */}
          {paymentSuccess && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-green-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Payment Successful!
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>
                      Your payment has been processed successfully
                      {paymentMethod && ` via ${paymentMethod}`}. Your booking
                      is now confirmed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="mb-8">
            <Link
              href="/bookings"
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-4"
            >
              ← Back to My Bookings
            </Link>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Booking Details
                </h1>
                <div className="mt-2 flex items-center space-x-4">
                  <span className="text-sm text-gray-500">
                    PNR: {booking.pnr}
                  </span>
                  <span className="text-sm text-gray-500">
                    Booking ID: {booking.id}
                  </span>
                </div>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusBadge.color}`}
              >
                {statusBadge.text}
              </span>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
            {/* Trip Information */}
            <div className="px-6 py-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Trip Information
              </h2>

              {booking.trip && (
                <div className="space-y-6">
                  {/* Route */}
                  <div className="flex items-center justify-between">
                    <div className="text-center flex-1">
                      <div className="text-2xl font-bold text-gray-900">
                        {getOriginCity(booking)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {getOriginStationName(booking)}
                      </div>
                      <div className="text-lg font-semibold text-gray-700 mt-2">
                        {formatTime(getDepartureTime(booking))}
                      </div>
                    </div>

                    <div className="flex-1 px-8">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300"></div>
                        </div>
                        <div className="relative flex justify-center">
                          <span className="bg-white px-3 text-sm text-gray-500">
                            {formatDate(getTripDate(booking))}
                          </span>
                        </div>
                      </div>
                      <div className="text-center mt-2">
                        <div className="text-sm text-gray-500">
                          Duration:{" "}
                          {getDuration(
                            getDepartureTime(booking),
                            getArrivalTime(booking)
                          )}
                        </div>
                        {booking.trip.route?.distance && (
                          <div className="text-sm text-gray-500">
                            Distance: {booking.trip.route.distance} km
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-center flex-1">
                      <div className="text-2xl font-bold text-gray-900">
                        {getDestinationCity(booking)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {getDestinationStationName(booking)}
                      </div>
                      <div className="text-lg font-semibold text-gray-700 mt-2">
                        {formatTime(getArrivalTime(booking))}
                      </div>
                    </div>
                  </div>

                  {/* Trip Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Bus Details
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">License Plate:</span>
                          <span className="font-medium">
                            {getBusLicensePlate(booking)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Capacity:</span>
                          <span className="font-medium">
                            {getBusCapacity(booking)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Bus Name:</span>
                          <span className="font-medium">
                            {booking.trip?.bus?.name || "Standard Bus"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Booking Details
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Seats Booked:</span>
                          <span className="font-medium">
                            {getSeatNumbers(booking)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">
                            Total Passengers:
                          </span>
                          <span className="font-medium">
                            {getPassengerCount(booking)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Total Amount:</span>
                          <span className="font-medium text-lg">
                            {formatCurrency(booking.totalAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Trip Status:</span>
                          <span className="font-medium capitalize">
                            {getTripStatus(booking)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Passenger Details */}
            <div className="px-6 py-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Passenger Details ({getPassengerCount(booking)})
              </h2>
              <div className="space-y-4">
                {passengers.length > 0 ? (
                  passengers.map((passenger, index: number) => (
                    <div
                      key={index}
                      className="flex justify-between items-start p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-semibold">
                                {passenger.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {passenger.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {passenger.email}
                            </div>
                            <div className="text-sm text-gray-500">
                              {passenger.phone}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Nationality</div>
                        <div className="font-medium text-gray-900">
                          {passenger.nationality}
                        </div>
                        {passenger.seatNumber && (
                          <>
                            <div className="text-sm text-gray-500 mt-1">
                              Seat
                            </div>
                            <div className="font-medium text-gray-900">
                              #{passenger.seatNumber}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No passenger details available
                  </div>
                )}
              </div>
            </div>

            {/* Booking Timeline */}
            <div className="px-6 py-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Booking Timeline
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Booking Created:</span>
                  <span className="font-medium">
                    {formatDateTime(booking.createdAt)}
                  </span>
                </div>
                {booking.expiresAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Expires At:</span>
                    <span className="font-medium">
                      {formatDateTime(booking.expiresAt)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Status:</span>
                  <span
                    className={`font-medium ${getStatusColor(
                      booking.status
                    )} px-2 py-1 rounded`}
                  >
                    {booking.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-gray-50 flex justify-between items-center">
              <Link
                href="/bookings"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Back to Bookings
              </Link>

              <div className="flex space-x-3">
                {booking.status === "TICKETED" && (
                  <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                    Download E-Ticket
                  </button>
                )}

                {(booking.status === "TICKETED" ||
                  booking.status === "CONFIRMED" ||
                  booking.status === "PAID") && (
                  <button
                    onClick={cancelBooking}
                    disabled={cancelling}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed"
                  >
                    {cancelling ? "Cancelling..." : "Cancel Booking"}
                  </button>
                )}

                {booking.status === "PENDING" && (
                  <button
                    onClick={handleCompletePayment}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Complete Payment
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Payment Information */}
          {booking.payment && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Payment Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Payment ID:</span>
                  <span className="ml-2 font-medium">{booking.payment.id}</span>
                </div>
                <div>
                  <span className="text-blue-700">Amount:</span>
                  <span className="ml-2 font-medium">
                    {formatCurrency(booking.payment.amount)}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Method:</span>
                  <span className="ml-2 font-medium capitalize">
                    {booking.payment.method?.toLowerCase()}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Status:</span>
                  <span className="ml-2 font-medium capitalize">
                    {booking.payment.status?.toLowerCase()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Help Section */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Need Help?
            </h3>
            <p className="text-blue-700 text-sm">
              If you have any questions about your booking, please contact our
              customer support at
              <a href="tel:+1234567890" className="font-semibold ml-1">
                +1 (234) 567-890
              </a>{" "}
              or
              <a
                href="mailto:support@busbooking.com"
                className="font-semibold ml-1"
              >
                support@busbooking.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
